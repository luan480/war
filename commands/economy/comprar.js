const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const path = require('path');
const fs = require('fs');
const { safeReadJson, safeWriteJson } = require('../liga/utils/helpers.js');

const economyPath = path.join(__dirname, 'economy.json');
const inventoryPath = path.join(__dirname, 'inventario.json');
const itensPath = path.join(__dirname, 'itens.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('comprar')
        .setDescription('🛒 Compra um item ou cargo da loja.')
        .addStringOption(option => 
            option.setName('item')
                .setDescription('O ID do item (veja na /loja)')
                .setRequired(true)
        ),

    async execute(interaction) {
        const itemId = interaction.options.getString('item').toLowerCase();
        const userId = interaction.user.id;
        const member = interaction.member; // O membro no servidor (para dar o cargo)

        // Carrega dados
        const itens = JSON.parse(fs.readFileSync(itensPath, 'utf8'));
        const economy = safeReadJson(economyPath);
        const inventory = safeReadJson(inventoryPath);

        // 1. Verifica se o item existe
        const itemAlvo = itens.find(i => i.id === itemId);
        if (!itemAlvo) {
            return interaction.reply({ content: '❌ Item não encontrado. Verifique o ID na `/loja`.', ephemeral: true });
        }

        // 2. Verifica se já tem o cargo (para não gastar dinheiro à toa)
        if (itemAlvo.tipo === 'cargo' && itemAlvo.roleId) {
            if (member.roles.cache.has(itemAlvo.roleId)) {
                return interaction.reply({ content: '❌ Você já possui este cargo!', ephemeral: true });
            }
        }

        // 3. Verifica saldo
        const saldoAtual = economy[userId] || 0;
        if (saldoAtual < itemAlvo.preco) {
            return interaction.reply({ content: `❌ Você não tem WarCoins suficientes. Faltam **$${itemAlvo.preco - saldoAtual}**.`, ephemeral: true });
        }

        // 4. Processa a Entrega (Lógica de Cargo vs Item Normal)
        let mensagemExtra = '';

        if (itemAlvo.tipo === 'cargo' && itemAlvo.roleId) {
            // Tenta dar o cargo
            const role = interaction.guild.roles.cache.get(itemAlvo.roleId);
            
            if (!role) {
                return interaction.reply({ content: '⚠️ Erro Interno: O cargo configurado na loja não existe no servidor. Avise um admin.', ephemeral: true });
            }

            try {
                // Tenta adicionar o cargo ao usuário
                await member.roles.add(role);
                mensagemExtra = `\n🎉 **Parabéns!** O cargo **${role.name}** foi adicionado ao seu perfil.`;
            } catch (error) {
                console.error(error);
                return interaction.reply({ content: '❌ Erro: O bot não tem permissão para dar este cargo. Verifique se o cargo do Bot está acima do cargo que ele tenta dar.', ephemeral: true });
            }
        }

        // 5. Cobrança e Registro
        // Retira dinheiro
        economy[userId] -= itemAlvo.preco;
        
        // Adiciona ao inventário (histórico de compras)
        if (!inventory[userId]) inventory[userId] = {};
        inventory[userId][itemId] = (inventory[userId][itemId] || 0) + 1;

        // Salva tudo
        safeWriteJson(economyPath, economy);
        safeWriteJson(inventoryPath, inventory);

        const embed = new EmbedBuilder()
            .setTitle('✅ Compra Realizada!')
            .setDescription(`Você comprou **${itemAlvo.nome}** por **$${itemAlvo.preco}**.${mensagemExtra}`)
            .setColor('#2ecc71')
            .setFooter({ text: `Novo saldo: $${economy[userId]}` });

        await interaction.reply({ embeds: [embed] });
    }
};