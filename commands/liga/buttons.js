/* commands/liga/buttons.js (CORRIGIDO E SIMPLIFICADO) */
const path = require('path');

// Carregamento seguro dos handlers
let handleRanking, handleReverter, handleIniciar, handlePerfil;
try { handleRanking = require('./handlers/handleRanking.js'); } catch (e) { console.error('Erro no Ranking:', e); }
try { handleReverter = require('./handlers/handleReverter.js'); } catch (e) { console.error('Erro no Reverter:', e); }
try { handleIniciar = require('./handlers/handleIniciar.js'); } catch (e) { console.error('Erro no Iniciar:', e); }
try { handlePerfil = require('./handlers/handlePerfil.js'); } catch (e) { console.error('Erro no Perfil:', e); }

module.exports = async (arg1, arg2) => {
    let client, interaction;

    // Lógica simples e infalível para descobrir quem é quem
    // Se o primeiro argumento tem 'customId', ele é a interação.
    if (arg1 && arg1.customId) {
        interaction = arg1;
        client = interaction.client;
    } 
    // Se o segundo argumento tem 'customId', então o primeiro é o client e o segundo é a interação.
    else if (arg2 && arg2.customId) {
        interaction = arg2;
        client = arg1;
    } 
    else {
        return console.error('❌ ERRO CRÍTICO: Não consegui encontrar a interação no buttons.js');
    }

    const ligaPath = path.join(__dirname);
    const pontuacaoPath = path.join(ligaPath, 'pontuacao.json');
    const partidasPath = path.join(ligaPath, 'partidas.json');

    try {
        const id = interaction.customId;

        // 1. Ranking e Ver Todos
        if (id === 'ver_ranking' || id === 'ver_todos_competidores') {
            if (handleRanking) await handleRanking(interaction, pontuacaoPath);
        }
        // 2. Reverter Partida
        else if (id.startsWith('edit_match_')) {
            if (handleReverter) await handleReverter(interaction, pontuacaoPath, partidasPath);
        }
        // 3. Registrar Partida (O botão que estava dando erro)
        else if (id === 'iniciar_contabilizacao') {
            if (handleIniciar) await handleIniciar(client, interaction, pontuacaoPath, partidasPath);
        }
        // 4. Estatísticas (Perfil)
        else if (id === 'ver_perfil_stats') {
            if (handlePerfil) await handlePerfil(interaction, pontuacaoPath, partidasPath);
        }
        
    } catch (err) {
        console.error("Erro ao processar botão:", err);
        if (!interaction.replied && !interaction.deferred) {
            await interaction.reply({ content: '❌ Erro interno ao processar o botão.', ephemeral: true });
        }
    }
};