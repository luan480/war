/* commands/liga/painel.js (VERSÃO CORRIGIDA - 4 BOTÕES) */
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { safeReadJson } = require('./utils/helpers.js'); 

module.exports = {
    data: { name: 'painel' },

    async criarPainelDashboard(guild, canalId) {
        const canal = await guild.channels.fetch(canalId).catch(() => null);
        if (!canal || !canal.isTextBased()) return console.log(`[Painel] Canal inválido.`);

        const painelEmbed = new EmbedBuilder()
            .setColor('#9B59B6')
            .setAuthor({ name: '🏆 LIGA DAS NAÇÕES 🏆' })
            .setTitle('🔥 A guerra começou! Quem dominará o mundo?')
            .setDescription(
                `📆 **Início:** 01/12 — **Fim:** 23/12\n` +
                `⚔️ **Só os fortes sobrevivem!**\n\n` +
                `__**PREMIAÇÃO POR COLOCAÇÃO:**__\n\n` +
                `🥇 **1º Lugar:** R$ 100,00 + <@&1429934221216186458>\n` +
                `🥈 **2º Lugar:** R$ 50,00 + <@&938174095470772305>\n` +
                `🥉 **3º Lugar:** <@&938174095470772305>\n\n` +
                `━━━━━━━━━━━━━━━━━━━━━━\n\n` +
                `Prepare suas estratégias e convoque seus aliados para a maior competição de War do servidor. A glória e as recompensas esperam por você.`
            )
            .setImage('https://cdn.discordapp.com/attachments/1082774011676729365/1283426407313182803/WAR.gif')
            .setFooter({ text: 'Sistema Oficial da Liga War' });

        // --- BOTÕES ATUALIZADOS (AGORA SÃO 4) ---
        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('iniciar_contabilizacao')
                .setLabel('Registrar')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('▶️'),
            new ButtonBuilder()
                .setCustomId('ver_ranking')
                .setLabel('Top 10')
                .setStyle(ButtonStyle.Success)
                .setEmoji('🏆'),
            new ButtonBuilder() // <--- O BOTÃO QUE FALTAVA VOLTOU
                .setCustomId('ver_todos_competidores')
                .setLabel('Ver Todos')
                .setStyle(ButtonStyle.Secondary)
                .setEmoji('📜'),
            new ButtonBuilder()
                .setCustomId('ver_perfil_stats')
                .setLabel('Estatísticas')
                .setStyle(ButtonStyle.Secondary)
                .setEmoji('📈')
        );

        const painelPath = path.join(__dirname, 'painel.json');
        const painelData = safeReadJson(painelPath);
        let painelMsg = null;

        if (painelData && painelData.messageId) {
            painelMsg = await canal.messages.fetch(painelData.messageId).catch(() => null);
        }

        if (painelMsg) {
            await painelMsg.edit({ embeds: [painelEmbed], components: [row] });
        } else {
            const novaMensagem = await canal.send({ embeds: [painelEmbed], components: [row] });
            fs.writeFileSync(painelPath, JSON.stringify({ messageId: novaMensagem.id, channelId: canal.id }, null, 2));
        }
    }
};