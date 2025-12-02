/* ========================================================================
   ARQUIVO: commands/economy/economyTextHandler.js (VERSÃO TURBO - ATALHOS)
   DESCRIÇÃO: Permite comandos curtos como %sacar, %dep, %buy.
   ======================================================================== */
const { Events, MessageFlags } = require('discord.js');

// Importa os arquivos
const bancoFile = require('./banco');
const comprarFile = require('./comprar');
const saldoFile = require('./saldo');
const trabalharFile = require('./trabalhar');
const coletarFile = require('./coletar');
const lojaFile = require('./loja');
const invFile = require('./inventario');
const sabotarFile = require('./sabotar');
const duelarFile = require('./duelar');
const rankFile = require('./rank-money');
const corridaFile = require('./corrida');
const pagarFile = require('./pagar');

// MAPA DE COMANDOS E ATALHOS
const comandos = {
    // Comandos Básicos
    'banco': bancoFile,
    'loja': lojaFile,
    'shop': lojaFile, // Atalho
    'pagar': pagarFile,
    'pay': pagarFile, // Atalho
    'trabalhar': trabalharFile,
    'work': trabalharFile,
    'w': trabalharFile, // Atalho ultra-curto
    'coletar': coletarFile,
    'daily': coletarFile,
    'diario': coletarFile,
    'd': coletarFile, // Atalho ultra-curto
    'saldo': saldoFile,
    'bal': saldoFile, // Atalho
    'atm': saldoFile,
    'inv': invFile,
    'inventario': invFile,
    'roubar': sabotarFile,
    'sabotar': sabotarFile,
    'rob': sabotarFile, // Atalho
    'duelar': duelarFile,
    'duel': duelarFile,
    'rank': rankFile,
    'top': rankFile,
    'corrida': corridaFile,
    'race': corridaFile,

    // --- ATALHOS DIRETOS (O Pulo do Gato) ---
    // Estes comandos apontam direto para o arquivo, mas já definem o subcomando
    'sacar': bancoFile,
    'with': bancoFile, // withdraw
    'depositar': bancoFile,
    'dep': bancoFile,
    'comprar': comprarFile,
    'buy': comprarFile
};

// Configuração dos Atalhos (Define qual subcomando eles forçam)
const shortcutConfig = {
    'sacar': 'sacar',
    'with': 'sacar',
    'depositar': 'depositar',
    'dep': 'depositar'
};

module.exports = (client) => {
    client.on(Events.MessageCreate, async (message) => {
        // Ignora bots e mensagens sem prefixo
        if (message.author.bot || !message.content.startsWith('%')) return;

        const args = message.content.slice(1).trim().split(/ +/);
        const commandName = args.shift().toLowerCase(); // Remove o primeiro comando e guarda (ex: 'sacar')
        
        // Verifica se o comando existe
        const comandoAlvo = comandos[commandName];
        if (!comandoAlvo) return;

        // Verifica se é um atalho direto (ex: %sacar)
        const forcedSubcommand = shortcutConfig[commandName];

        // Cria a "Interação Falsa"
        const fakeInteraction = {
            id: message.id,
            user: message.author,
            member: message.member,
            guild: message.guild,
            channel: message.channel,
            client: client,
            
            // Sistema de Resposta Inteligente
            reply: async (opts) => {
                const content = typeof opts === 'string' ? opts : opts.content;
                const embeds = opts.embeds || [];
                if (opts.ephemeral || opts.flags === MessageFlags.Ephemeral) {
                    return message.reply(`🔒 **Privado:** ${content || ''}`).catch(()=>{});
                }
                return message.reply({ content, embeds, components: opts.components }).catch(()=>{});
            },
            
            deferReply: async () => {},
            editReply: async (opts) => message.channel.send(opts),
            followUp: async (opts) => message.channel.send(opts),
            fetchReply: async () => message,
            
            // Tratamento de Opções (Inputs)
            options: {
                getUser: () => message.mentions.users.first(),
                getMember: () => message.mentions.members.first(),
                
                getString: (name) => {
                    // Para comprar item (%buy espada)
                    if (name === 'item') return args.join(' ');
                    
                    if (name === 'valor') {
                        // CASO 1: Atalho Direto (%sacar 100) -> O valor é o PRIMEIRO argumento (args[0])
                        if (forcedSubcommand) return args[0];

                        // CASO 2: Comando Completo (%banco sacar 100) -> O valor é o SEGUNDO argumento (args[1])
                        if (['sacar', 'depositar'].includes(args[0]?.toLowerCase())) return args[1];

                        // CASO 3: Pagar (%pagar @user 100) -> Valor costuma ser pego no getInteger, mas se precisar string...
                        return args[0];
                    }
                    return args.join(' ');
                },
                
                getInteger: (name) => {
                    // Tenta achar um número na mensagem
                    // Ignora palavras reservadas como "sacar" ou menções <@...>
                    const num = args.find(a => 
                        !isNaN(parseInt(a)) && 
                        !a.startsWith('<@') && 
                        !['sacar', 'depositar'].includes(a.toLowerCase())
                    );
                    return num ? parseInt(num) : null;
                },
                
                getSubcommand: () => {
                    // Se for atalho (%sacar), retorna o subcomando forçado
                    if (forcedSubcommand) return forcedSubcommand;

                    // Se for comando normal (%banco sacar), lê o primeiro argumento
                    const sub = args[0]?.toLowerCase();
                    if (['sacar', 'depositar', 'info', 'ver'].includes(sub)) return sub === 'ver' ? 'info' : sub;
                    return null;
                }
            }
        };

        try {
            await comandoAlvo.execute(fakeInteraction);
        } catch (error) {
            console.error(`Erro no comando texto %${commandName}:`, error);
        }
    });
};