/* handlers/statusHandler.js (COM HALL DA FAMA + @MENÇÃO) */
const { ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    // CAMINHOS
    const statusPath = path.join(__dirname, '../status.json');
    const pontuacaoPath = path.join(__dirname, '../commands/liga/pontuacao.json');
    const historicoPath = path.join(__dirname, '../commands/promocao/historico.json');

    if (!fs.existsSync(statusPath)) return console.warn('[Status] status.json não encontrado.');

    let currentIndex = 0;

    const updateStatus = () => {
        try {
            const statusList = JSON.parse(fs.readFileSync(statusPath, 'utf8'));
            const statusData = statusList[currentIndex];

            if (statusData) {
                // 1. DADOS GERAIS
                const totalMembers = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
                const totalServers = client.guilds.cache.size;

                // 2. DADOS DA LIGA (ATUAL)
                let top1 = 'Ninguém', top1pts = 0;
                let top2 = 'Ninguém', top2pts = 0;
                let top3 = 'Ninguém', top3pts = 0;

                if (fs.existsSync(pontuacaoPath)) {
                    const pontosRaw = fs.readFileSync(pontuacaoPath, 'utf8');
                    if (pontosRaw.trim()) {
                        const pontos = JSON.parse(pontosRaw);
                        const sorted = Object.values(pontos).sort((a, b) => b.pontos - a.pontos);

                        if (sorted[0]) { top1 = `@${sorted[0].nome}`; top1pts = sorted[0].pontos; }
                        if (sorted[1]) { top2 = `@${sorted[1].nome}`; top2pts = sorted[1].pontos; }
                        if (sorted[2]) { top3 = `@${sorted[2].nome}`; top3pts = sorted[2].pontos; }
                    }
                }

                // 3. DADOS DO HALL DA FAMA (HISTÓRICO)
                let lendaNome = "Nenhuma Lenda";
                let lendaTitulo = "Indefinido";
                
                if (fs.existsSync(historicoPath)) {
                    try {
                        const historicoRaw = fs.readFileSync(historicoPath, 'utf8');
                        if (historicoRaw.trim()) {
                            const historico = JSON.parse(historicoRaw);
                            // Pega uma lenda aleatória do histórico (se houver)
                            // Supomos que historico seja { "ID": { nome: "Luan", titulos: 2 } } ou array
                            const lendas = Object.values(historico);
                            if (lendas.length > 0) {
                                const lendaSorteada = lendas[Math.floor(Math.random() * lendas.length)];
                                lendaNome = `@${lendaSorteada.nome || lendaSorteada.user}`; 
                                lendaTitulo = lendaSorteada.patente || "Campeão Antigo";
                            }
                        }
                    } catch (e) { console.error("Erro ao ler histórico:", e); }
                }

                // 4. SUBSTITUIÇÃO DAS VARIÁVEIS
                let finalString = statusData.text
                    .replace('{members}', totalMembers)
                    .replace('{servers}', totalServers)
                    .replace('{top1}', top1).replace('{top1_pts}', top1pts)
                    .replace('{top2}', top2).replace('{top2_pts}', top2pts)
                    .replace('{top3}', top3).replace('{top3_pts}', top3pts)
                    .replace('{lenda}', lendaNome) // Nome da Lenda (ex: @Luan)
                    .replace('{titulo_lenda}', lendaTitulo); // Ex: Marechal

                // 5. DEFINE O TIPO
                let type = ActivityType.Playing;
                switch (statusData.type.toLowerCase()) {
                    case 'watching': type = ActivityType.Watching; break;
                    case 'listening': type = ActivityType.Listening; break;
                    case 'competing': type = ActivityType.Competing; break;
                    case 'streaming': type = ActivityType.Streaming; break;
                }

                client.user.setPresence({
                    activities: [{ name: finalString, type: type }],
                    status: 'online'
                });
            }

            // Próximo
            currentIndex = (currentIndex + 1) % statusList.length;

        } catch (error) {
            console.error('Erro ao atualizar status:', error);
        }
    };

    updateStatus();
    // 30 minutos = 1800000
    setInterval(updateStatus, 1800000); 
};