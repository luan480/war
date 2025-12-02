/* ARQUIVO: commands/liga/handlers/handlePerfil.js */
const { EmbedBuilder } = require('discord.js');
const { safeReadJson } = require('../utils/helpers.js');

module.exports = async (interaction, pontuacaoPath, partidasPath) => {
    try {
        await interaction.deferReply({ ephemeral: true });

        const userId = interaction.user.id;
        const ranking = safeReadJson(pontuacaoPath);
        const partidas = safeReadJson(partidasPath);

        if (!ranking[userId]) {
            return interaction.editReply({ content: '❌ Você ainda não pontuou na Liga.' });
        }

        const dadosUsuario = ranking[userId];
        let jogosJogados = 0;
        let vitorias = 0; 
        let melhorPontuacao = 0;

        if (partidas) {
            for (const idPartida in partidas) {
                const dadosPartida = partidas[idPartida].pontos;
                if (!dadosPartida) continue;
                
                if (dadosPartida[userId] !== undefined) {
                    jogosJogados++;
                    if (dadosPartida[userId] > melhorPontuacao) melhorPontuacao = dadosPartida[userId];

                    const placarOrdenado = Object.entries(dadosPartida).sort((a, b) => b[1] - a[1]);
                    if (placarOrdenado.length > 0 && placarOrdenado[0][0] === userId) {
                        vitorias++;
                    }
                }
            }
        }

        const winRate = jogosJogados > 0 ? ((vitorias / jogosJogados) * 100).toFixed(0) : 0;
        const dinheiroGanho = (dadosUsuario.pontos || 0) * 100;

        const embed = new EmbedBuilder()
            .setTitle(`📊 Estatísticas: ${interaction.user.username}`)
            .setColor('#0099FF')
            .setThumbnail(interaction.user.displayAvatarURL())
            .addFields(
                { name: '⚔️ Jogos', value: `${jogosJogados}`, inline: true },
                { name: '🏆 Vitórias', value: `${vitorias} (${winRate}%)`, inline: true },
                { name: '🎯 Pontos Totais', value: `**${dadosUsuario.pontos || 0}**`, inline: true },
                { name: '🔥 Recorde', value: `${melhorPontuacao} pts`, inline: true },
                { name: '💰 Fortuna', value: `W$ ${dinheiroGanho.toLocaleString('pt-BR')}`, inline: true }
            )
            .setFooter({ text: 'Liga War' });

        await interaction.editReply({ embeds: [embed] });

    } catch (error) {
        console.error('Erro no handlePerfil:', error);
        await interaction.editReply({ content: '❌ Erro ao calcular estatísticas.' });
    }
};