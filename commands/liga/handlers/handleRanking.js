const { EmbedBuilder } = require('discord.js');
const { safeReadJson, capitalize } = require('../utils/helpers.js');

/**
 * Manipulador para os botões 'ver_ranking' e 'ver_todos_competidores'.
 */
module.exports = async (interaction, pontuacaoPath) => {
    await interaction.deferReply({ ephemeral: true });

    const dados = safeReadJson(pontuacaoPath);
    
    // Converte o objeto de objetos em um array simples para ordenar
    // Antes: { "Luan": 10 } -> Agora: { "123": { nome: "Luan", pontos: 10 } }
    const listaJogadores = Object.values(dados); 

    // Ordena do maior para o menor
    const sorted = listaJogadores.sort((a, b) => b.pontos - a.pontos);

    if (interaction.customId === 'ver_ranking') {
        const top10 = sorted.slice(0, 10)
            .map((j, i) => `**${i + 1}.** ${capitalize(j.nome)} — ${j.pontos} pts`)
            .join('\n');

        const embed = new EmbedBuilder()
            .setTitle('🏆 Top 10 do Ranking')
            .setDescription(top10 || 'Nenhum competidor registrado.')
            .setColor('Gold');
            
        return interaction.editReply({ embeds: [embed] });
    }

    if (interaction.customId === 'ver_todos_competidores') {
        const lista = sorted
            .map(j => `${capitalize(j.nome)} — ${j.pontos} pts`)
            .join('\n');
            
        const embed = new EmbedBuilder()
            .setTitle('📜 Todos os Competidores')
            .setDescription(lista || 'Nenhum competidor registrado.')
            .setColor('Blue');

        return interaction.editReply({ embeds: [embed] });
    }
};