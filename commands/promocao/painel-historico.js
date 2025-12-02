/* ========================================================================
   ARQUIVO: commands/promocao/painel-historico.js
   DESCRIÇÃO: Cria o Painel do Hall da Fama
   ======================================================================== */

const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('painel-historico')
        .setDescription('Cria o mural do Hall da Fama (Histórico de Vencedores).')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('🏛️ HALL DA FAMA - WARGROW')
            .setDescription(
                'Bem-vindo ao museu dos campeões.\n' +
                'Aqui estão eternizados os nomes daqueles que fizeram história.\n\n' +
                '🔎 **Selecione uma categoria abaixo:**'
            )
            .setColor('#b9bbbe') // Prata
            .setImage('https://media.discordapp.net/attachments/1082774011676729365/1441559892384153641/ABS2GSmeA2G-_1ZyUrgn3TSxkyp8fmk2XfdtiRDInbQODiQFR14HeLnNnPpew_KoqEsuEyM-ZwZO8ZqFuDmY6_tbt7si_N5Hp3bM7lETvJNk83yFLN-_Ahih0tv_G94hWgdbdADF7aGm_0fEnH-57a61alWxR8fxgE_ZEaOnfjLdPIpOJzDKUAs1024-rj.png?ex=692ec305&is=692d7185&hm=f8aaf3ea2c0380fc7a81cdd79713f128beaff26ae93494c3edb0bd3b55afa182&=&format=webp&quality=lossless'); // Use a sua imagem aqui se quiser

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('hist_liga').setLabel('🏆 Liga').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('hist_imperador').setLabel('👑 Imperador').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('hist_eventos').setLabel('⚔️ Eventos').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('hist_records').setLabel('📊 Records').setStyle(ButtonStyle.Danger)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};