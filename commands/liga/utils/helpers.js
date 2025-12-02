/* ========================================================================
   ARQUIVO: commands/liga/utils/helpers.js
   DESCRIÇÃO: Funções de IO seguro e Lógica de Pontuação por ID.
   ======================================================================== */

const fs = require('fs');
const path = require('path');

// Caminho para o arquivo de pontuação
const pontosPath = path.join(__dirname, '../pontuacao.json');

/**
 * Lê um arquivo JSON de forma segura.
 */
const safeReadJson = (filePath) => {
    if (!fs.existsSync(filePath)) {
        try {
            fs.writeFileSync(filePath, JSON.stringify({}, null, 2));
        } catch (err) {
            console.error(`[ERRO] Não foi possível criar ${filePath}:`, err);
            return {};
        }
        return {};
    }
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        if (!data.trim()) return {};
        return JSON.parse(data);
    } catch (e) {
        console.error(`[ERRO] Arquivo corrompido: ${filePath}`, e);
        return {};
    }
};

/**
 * Escreve dados em um arquivo JSON de forma ATÔMICA.
 */
const safeWriteJson = (filePath, data) => {
    const tempPath = `${filePath}.tmp`;
    try {
        fs.writeFileSync(tempPath, JSON.stringify(data, null, 2));
        fs.renameSync(tempPath, filePath);
    } catch (err) {
        console.error(`[ERRO] Falha ao salvar em ${filePath}:`, err);
        try { fs.unlinkSync(tempPath); } catch (e) {}
    }
};

/**
 * Formata strings (Primeira letra maiúscula)
 */
const capitalize = (s) => {
    if (typeof s !== 'string' || s.length === 0) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
};

/* ========================================================================
   NOVAS FUNÇÕES: LÓGICA DE PONTOS POR ID
   ======================================================================== */

const adicionarPontos = (usuario, quantidade) => {
    const dados = safeReadJson(pontosPath);
    const userId = usuario.id;

    // Se não existir, cria o registro
    if (!dados[userId]) {
        dados[userId] = {
            id: userId,
            nome: usuario.username, // Salva o nome para facilitar a leitura no JSON
            pontos: 0
        };
    }

    // Atualiza o nome (caso o usuário tenha trocado de nick no Discord)
    dados[userId].nome = usuario.username;
    
    // Soma os pontos
    dados[userId].pontos += quantidade;

    safeWriteJson(pontosPath, dados);
    return dados[userId].pontos;
};

const removerPontos = (usuario, quantidade) => {
    const dados = safeReadJson(pontosPath);
    const userId = usuario.id;

    if (!dados[userId]) return 0; // Se não existe, não tem o que tirar

    // Atualiza nome
    dados[userId].nome = usuario.username;

    dados[userId].pontos -= quantidade;
    if (dados[userId].pontos < 0) dados[userId].pontos = 0; // Não deixa ficar negativo

    safeWriteJson(pontosPath, dados);
    return dados[userId].pontos;
};

const definirPontos = (usuario, quantidade) => {
    const dados = safeReadJson(pontosPath);
    const userId = usuario.id;

    if (!dados[userId]) {
        dados[userId] = { id: userId, nome: usuario.username, pontos: 0 };
    }
    
    dados[userId].nome = usuario.username;
    dados[userId].pontos = quantidade;

    safeWriteJson(pontosPath, dados);
    return dados[userId].pontos;
};

module.exports = { 
    safeReadJson, 
    safeWriteJson, 
    capitalize,
    adicionarPontos,
    removerPontos,
    definirPontos
};