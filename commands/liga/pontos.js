const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { adicionarPontos, removerPontos, definirPontos } = require('./utils/helpers.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pontos')
        .setDescription('Gerencia os pontos da Liga via Menção (@).')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(subcommand =>
            subcommand.setName('adicionar').setDescription('Adiciona pontos a um jogador.')
                .addUserOption(opt => opt.setName('usuario').setDescription('Selecione o jogador').setRequired(true))
                .addIntegerOption(opt => opt.setName('quantidade').setDescription('Pontos a adicionar').setRequired(true))
        )
        .addSubcommand(subcommand =>
            subcommand.setName('remover').setDescription('Remove pontos de um jogador.')
                .addUserOption(opt => opt.setName('usuario').setDescription('Selecione o jogador').setRequired(true))
                .addIntegerOption(opt => opt.setName('quantidade').setDescription('Pontos a remover').setRequired(true))
        )
        .addSubcommand(subcommand =>
            subcommand.setName('definir').setDescription('Define o total exato de pontos.')
                .addUserOption(opt => opt.setName('usuario').setDescription('Selecione o jogador').setRequired(true))
                .addIntegerOption(opt => opt.setName('quantidade').setDescription('Novo total de pontos').setRequired(true))
        ),
    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const usuario = interaction.options.getUser('usuario'); // Pega o objeto User real
        const quantidade = interaction.options.getInteger('quantidade');

        try {
            let novoSaldo;
            let acaoMsg;

            if (subcommand === 'adicionar') {
                novoSaldo = adicionarPontos(usuario, quantidade);
                acaoMsg = `adicionados para`;
            } else if (subcommand === 'remover') {
                novoSaldo = removerPontos(usuario, quantidade);
                acaoMsg = `removidos de`;
            } else if (subcommand === 'definir') {
                novoSaldo = definirPontos(usuario, quantidade);
                acaoMsg = `definidos para`;
            }

            // Resposta bonita usando a menção
            await interaction.reply({
                content: `✅ **${quantidade}** pontos ${acaoMsg} ${usuario}. Total atual: **${novoSaldo}** 🏆`,
                ephemeral: false
            });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ Erro ao atualizar pontos.', ephemeral: true });
        }
    }
};