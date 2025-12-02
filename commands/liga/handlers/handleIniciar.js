/* commands/liga/handlers/handleIniciar.js (CORRIGIDO E SEM ERRO DE SINTAXE) */
const fs = require('fs');
const path = require('path');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { safeReadJson, safeWriteJson } = require('../utils/helpers.js');

// CAMINHOS DOS ARQUIVOS
// Garante que o caminho volte duas pastas (..) para achar a pasta economy
const economyPath = path.join(__dirname, '../../economy/economy.json');

// VARIÁVEL DE CONTROLE (SEMÁFORO)
let sessaoAtual = null; 

function extractMentionedIds(text) {
    const matches = text.match(/<@!?(\d+)>/g);
    if (!matches) return [];
    return matches.map(m => m.replace(/[<@!>]/g, ''));
}

async function runQuestionProcess(interaction) {
    const perguntasPath = path.join(__dirname, '..', 'perguntas.json');
    const perguntas = safeReadJson(perguntasPath);
    const respostas = [];
    const pontosBuffer = {};

    const addBuffer = (user, qtd) => {
        if (!user) return;
        if (!pontosBuffer[user.id]) {
            pontosBuffer[user.id] = { pontos: 0, userObj: user };
        }
        pontosBuffer[user.id].pontos += qtd;
    };

    for (const [i, p] of perguntas.entries()) {
        let pontosTexto = '';
        if (p.type === 'combate') pontosTexto = `(Ganha ${p.pontosGanhos} / Perde ${Math.abs(p.pontosPerdidos)})`;
        else if (p.pontos) pontosTexto = `(${p.pontos >= 0 ? '+' : ''}${p.pontos} pts)`;

        // --- CORREÇÃO AQUI: Troquei as crases internas por aspas simples ---
        const perguntaMsg = await interaction.channel.send({ 
            content: `**${p.pergunta}**\n${pontosTexto}\n\n*Responda com '.' ou 'ninguem' para pular.*` 
        });
        
        const isLastQuestion = i === perguntas.length - 1;
        const timeLimit = isLastQuestion ? 30000 : 120000;

        try {
            const collected = await interaction.channel.awaitMessages({ 
                filter: m => m.author.id === interaction.user.id, 
                max: 1, 
                time: timeLimit, 
                errors: ['time'] 
            });
            
            const userReply = collected.first();
            const content = userReply.content || '';
            const contentLower = content.trim().toLowerCase();

            if (contentLower === '.' || contentLower === 'ninguem' || contentLower === 'ninguém') {
                respostas.push({ resposta: '—', pergunta: p });
            } 
            else if (content.trim().length > 0) {
                respostas.push({ resposta: content, pergunta: p });

                if (p.type === 'combate') {
                    const linhas = content.split('\n');
                    for (const linha of linhas) {
                        const partes = linha.split(/\s+matou\s+/i);
                        if (partes.length >= 2) {
                            const ladoAssassino = partes[0];
                            const ladoVitimas = partes.slice(1).join(' ');
                            const idsAssassinos = extractMentionedIds(ladoAssassino);
                            const idsVitimas = extractMentionedIds(ladoVitimas);

                            idsAssassinos.forEach(id => {
                                const user = userReply.mentions.users.get(id);
                                if (user) addBuffer(user, p.pontosGanhos * idsVitimas.length);
                            });
                            idsVitimas.forEach(id => {
                                const user = userReply.mentions.users.get(id);
                                if (user) addBuffer(user, p.pontosPerdidos);
                            });
                        }
                    }
                } else if (p.pontos) {
                    userReply.mentions.users.forEach(user => {
                        addBuffer(user, p.pontos);
                    });
                }
            } else {
                 respostas.push({ resposta: 'Sem resposta', pergunta: p });
            }
            await userReply.delete().catch(() => {});

        } catch (erro) {
            respostas.push({ resposta: 'Tempo esgotado', pergunta: p });
            const msgTimeout = await interaction.channel.send(`*Tempo esgotado.*`);
            setTimeout(() => msgTimeout.delete(), 5000);
        } finally {
            await perguntaMsg.delete().catch(() => {});
        }
    }
    return { pontosBuffer, respostas };
}

module.exports = async (client, interaction, pontuacaoPath, partidasPath) => {
    const botClient = client || interaction.client;

    if (sessaoAtual) {
        if (Date.now() - sessaoAtual.timestamp > 300000) {
            sessaoAtual = null;
        } else {
            if (sessaoAtual.userId !== interaction.user.id) {
                return interaction.reply({ 
                    content: `⛔ **Canal Ocupado!** <@${sessaoAtual.userId}> está registrando agora.`, 
                    ephemeral: true 
                });
            }
        }
    }

    sessaoAtual = { userId: interaction.user.id, timestamp: Date.now() };
    let permissionGranted = false;

    try {
        await interaction.deferUpdate();

        try {
            await interaction.channel.permissionOverwrites.edit(interaction.user, {
                SendMessages: true,
                AttachFiles: true,
                AddReactions: false
            });
            permissionGranted = true;
        } catch (err) {
            return interaction.followUp({ content: '❌ Erro de permissão.', ephemeral: true });
        }

        let localPrintPath = null;
        const promptMsg = await interaction.channel.send({ 
            content: `${interaction.user}, canal liberado!\nEnvie o **PRINT** da vitória.\n*Tempo: 2 minutos.*` 
        });
        
        const collector = interaction.channel.createMessageCollector({ 
            filter: msg => msg.author.id === interaction.user.id, time: 120000, max: 1 
        });

        collector.on('collect', async collectedMessage => {
            let tempPath = null;
            try {
                const attachment = collectedMessage.attachments.first();
                if (!attachment || !attachment.contentType?.startsWith('image/')) {
                    await interaction.followUp({ content: '❌ Imagem inválida.', ephemeral: true });
                    return;
                }
                const response = await fetch(attachment.url);
                const imageBuffer = Buffer.from(await response.arrayBuffer());
                const tempDir = path.join(__dirname, '..', '..', '..', 'temp_prints');
                if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
                const fileName = `${Date.now()}-${attachment.name}`;
                tempPath = path.join(tempDir, fileName);
                fs.writeFileSync(tempPath, imageBuffer);
                localPrintPath = tempPath;

                await collectedMessage.delete().catch(() => {});
                await promptMsg.delete().catch(() => {});

                const initialMessage = await interaction.channel.send({ content: '✅ Print ok! Responda abaixo.', fetchReply: true });
                const { pontosBuffer, respostas } = await runQuestionProcess(interaction);

                const rankingGeral = safeReadJson(pontuacaoPath);
                const economyData = safeReadJson(economyPath);
                let logEconomia = [];

                for (const userId in pontosBuffer) {
                    const dados = pontosBuffer[userId];
                    if (!rankingGeral[userId]) {
                        rankingGeral[userId] = { id: userId, nome: dados.userObj.username, pontos: 0 };
                    }
                    rankingGeral[userId].nome = dados.userObj.username;
                    rankingGeral[userId].pontos += dados.pontos;

                    if (dados.pontos > 0) {
                        const recompensa = dados.pontos * 100;
                        economyData[userId] = (economyData[userId] || 0) + recompensa;
                        logEconomia.push(`<@${userId}>: +W$ ${recompensa}`);
                    }
                }
                
                safeWriteJson(pontuacaoPath, rankingGeral);
                safeWriteJson(economyPath, economyData);

                const embedFinal = new EmbedBuilder()
                    .setTitle('🏆 Resumo da Partida')
                    .setDescription(`Registrado por: ${interaction.user}`)
                    .setColor('Green')
                    .setTimestamp();

                respostas.forEach(resp => {
                    if (resp.resposta && resp.resposta !== 'Sem resposta' && resp.resposta !== '—') {
                        embedFinal.addFields({ name: resp.pergunta.pergunta, value: resp.resposta });
                    }
                });

                const resumoPontos = Object.values(pontosBuffer)
                    .map(d => `**${d.userObj.username}**: ${d.pontos >= 0 ? '+' : ''}${d.pontos} pts`)
                    .join('\n') || 'Nenhuma alteração.';
                
                embedFinal.addFields({ name: '📊 Pontuação', value: resumoPontos, inline: true });
                if (logEconomia.length > 0) embedFinal.addFields({ name: '💰 W$', value: logEconomia.join('\n'), inline: true });

                const tempMsg = await interaction.channel.send({ embeds: [embedFinal], components: [] });
                const summaryRow = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId(`edit_match_${tempMsg.id}`).setLabel('Reverter').setStyle(ButtonStyle.Danger).setEmoji('↩️')
                );
                const summaryMessage = await tempMsg.edit({ components: [summaryRow] });

                const partidas = safeReadJson(partidasPath);
                const pontosSimples = {};
                for (const uid in pontosBuffer) pontosSimples[uid] = pontosBuffer[uid].pontos;
                partidas[summaryMessage.id] = { adminId: interaction.user.id, pontos: pontosSimples };
                safeWriteJson(partidasPath, partidas);
                
                setTimeout(() => initialMessage.delete().catch(() => {}), 15000);
                setTimeout(() => summaryMessage.delete().catch(() => {}), 60000);

                const canalPrintsId = '1441450173137031198';
                if (canalPrintsId && canalPrintsId !== interaction.channel.id) {
                    const canalPrints = await botClient.channels.fetch(canalPrintsId).catch(() => null);
                    if (canalPrints) {
                        await canalPrints.send({ content: `Log ID: ${summaryMessage.id}`, embeds: [embedFinal], files: localPrintPath ? [localPrintPath] : [] });
                    }
                }

            } finally {
                if (localPrintPath && fs.existsSync(localPrintPath)) fs.unlinkSync(localPrintPath);
                if (permissionGranted) await interaction.channel.permissionOverwrites.delete(interaction.user).catch(() => {});
                sessaoAtual = null;
            }
        });

        collector.on('end', async (collected, reason) => {
            if (permissionGranted) await interaction.channel.permissionOverwrites.delete(interaction.user).catch(() => {});
            if (sessaoAtual && sessaoAtual.userId === interaction.user.id) sessaoAtual = null;
            if (reason === 'time' && collected.size === 0) {
                await promptMsg.edit({ content: '⌛ Tempo esgotado.' }).catch(()=>{});
                setTimeout(() => promptMsg.delete().catch(() => {}), 5000);
            }
        });

    } catch (erro) {
        console.error('Erro no handleIniciar:', erro);
        try { if (permissionGranted) await interaction.channel.permissionOverwrites.delete(interaction.user); } catch {}
        sessaoAtual = null;
    }
};