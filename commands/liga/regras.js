/* commands/liga/regras.js */
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('regras_liga')
        .setDescription('Envia o Embed oficial de Regras e Instruções da Liga.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const embed = new EmbedBuilder()
            .setColor('#FF0000') // Vermelho War
            .setAuthor({ name: '⚔️ LIGA WORLDWAR BR ⚔️', iconURL: interaction.guild.iconURL() })
            .setTitle('📜 Regras Oficiais & Guia de Registro')
            .setDescription('Nossas regras foram elaboradas para garantir uma experiência de jogo madura, justa e desafiadora para todos os generais.')
            .setImage('https://cdn.discordapp.com/attachments/1082774011676729365/1283426407313182803/WAR.gif') // Seu GIF de War
            .addFields(
                {
                    name: '🚨 REQUISITOS OBRIGATÓRIOS',
                    value: 
                        '• **Duração:** Máx. 1 hora (Termina após a rodada do último jogador).\n' +
                        '• **Jogadores:** Mínimo de 6 participantes.\n' +
                        '• **Inscrição:** Todos devem ser membros do servidor.\n' +
                        '• **Limite:** Máx. 3 partidas por dia por jogador.\n' +
                        '• **1ª Rodada:** 🚫 Proibido alocar todas as tropas no mesmo continente.'
                },
                {
                    name: '🚫 ANTI-JOGO (PROIBIDO)',
                    value: 
                        '❌ **Bugs/Cheats:** Explorar falhas ou usar hacks.\n' +
                        '❌ **Ghosting:** Dar dicas por call/live para quem está jogando.\n' +
                        '❌ **Farming:** Ceder territórios propositalmente para gerar cartas.\n' +
                        '❌ **Falsa Trégua:** Retirar tropas para atacar outro local traiçoeiramente.\n' +
                        '❌ **Perseguição:** Focar um jogador por motivos pessoais/externos.\n' +
                        '❌ **Kamikaze:** Sacrificar tropas sem lógica estratégica.\n' +
                        '❌ **Entregar Abate:** Facilitar a eliminação propositalmente.'
                },
                {
                    name: '━━━━━━━━━━━━━━━━━━━━━━━━━━',
                    value: '⠀', // Separador invisível
                },
                {
                    name: '📖 COMO REGISTRAR UMA PARTIDA',
                    value: 
                        '**1️⃣ Iniciar:** Vá ao **Painel da Liga** e clique em **"▶️ Registrar"**.\n' +
                        '*(Se o canal estiver ocupado, o bot avisará. Aguarde sua vez.)*\n\n' +
                        '**2️⃣ Comprovante:** O bot abrirá o chat. Envie o **Print da Vitória** em até 2 minutos.\n\n' +
                        '**3️⃣ Responder:** O bot fará 4 perguntas. **MARQUE (@Mention)** os jogadores nas respostas.'
                },
                {
                    name: '📝 PERGUNTAS & PONTUAÇÃO',
                    value: 
                        '🏆 **1. GRANDE VENCEDOR (+30 pts)**\n' +
                        'Responda marcando o ganhador. Ex: `@Luan`\n\n' +
                        '🌍 **2. MAIS TERRITÓRIOS (+10 pts)**\n' +
                        'Responda marcando o jogador. Ex: `@Maria`\n\n' +
                        '⚔️ **3. COMBATES (+10 pts Kill / -20 pts Morte)**\n' +
                        'Use a palavra **"matou"**. Ex: `@Luan matou @Joao, @Pedro`\n' +
                        '*(Se ninguém morreu, digite `.` para pular)*\n\n' +
                        '⚠️ **4. HOUVE ANTI-JOGO? (-20 pts)**\n' +
                        'Marque o infrator. Ex: `@Troll`\n' +
                        '*(Se foi jogo limpo, digite `.` para pular)*'
                },
                {
                    name: '💰 ECONOMIA & RECOMPENSAS',
                    value: 
                        '✅ **Ranking:** Atualizado instantaneamente.\n' +
                        '💵 **Dinheiro:** Cada **1 Ponto** = **WC$ 100** na conta!\n' +
                        '🔄 **Errou?** Use o botão **"↩️ Reverter"** no final do registro para cancelar.',
                    inline: false
                }
            )
            .setFooter({ text: 'Sistema Oficial da Liga War • Jogue com honra!' })
            .setTimestamp();

        // Envia para o canal
        await interaction.channel.send({ embeds: [embed] });
        await interaction.editReply('✅ Regras enviadas com sucesso!');
    }
};