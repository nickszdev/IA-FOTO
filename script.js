let pedido = 'Olhe a foto deste comprovante e responda em UMA linha, sem escrever mais nada, com 2 pedaços separados por |. Primeiro pedaço: o emoji da categoria, o nome do estabelecimento dentro de <strong>, e depois cada item comprado com seu valor, um por linha usando <br>. Segundo pedaço: o total pago, só o número, com ponto e sempre com duas casas decimais. As categorias são: 🛒 Mercado, 🚗 Transporte, 🍔 Comida, 💊 Saúde, 🎉 Lazer, 🏠 Casa, 💸 Outros. Exemplo de resposta: 🍔 <strong>Padaria Pão Quente</strong><br>Pão — R$ 5,00<br>Leite — R$ 4,50|9.50';
let total = 0;
let quantidade = 0;

function arquivoParaDataURL(arquivo) {
    return new Promise((resolve, reject) => {
        const leitor = new FileReader();
        leitor.onload = () => resolve(leitor.result);
        leitor.onerror = reject;
        leitor.readAsDataURL(arquivo);
    });
}

async function lerFoto() {
    console.log("lerFoto foi chamada");

    let input = document.querySelector(".foto");
    let foto = input.files[0];

    if (!foto) {
        alert("Escolha uma foto primeiro!");
        return;
    }

    try {
        let imagem = await arquivoParaDataURL(foto);
        let resposta = await puter.ai.chat(pedido, imagem);
        console.log("Resposta da IA:", resposta);

        let texto = String(resposta.message.content).trim();
        let partes = texto.split("|");

        if (partes.length < 2) {
            alert("A IA não respondeu no formato esperado:\n" + texto);
            return;
        }

        let valor = Number(partes[1].replace(/[^\d,.-]/g, "").replace(",", "."));

        if (isNaN(valor)) {
            alert("Não consegui entender o total: " + partes[1]);
            return;
        }

        document.querySelector(".lista").innerHTML += `
            <div class="comprovante">
                <div class="itens">${partes[0].trim()}</div>
                <div class="total-nota">Total da nota: R$ ${valor.toFixed(2).replace(".", ",")}</div>
            </div>
        `;

        total += valor;
        quantidade++;

        document.querySelector(".valor-total").innerHTML =
            total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

        document.querySelector(".comprovantes").innerHTML =
            quantidade + (quantidade === 1 ? " comprovante lido" : " comprovantes lidos");

    } catch (erro) {
        console.error("Erro:", erro);
        alert("Deu erro ao ler o comprovante. Veja o console (F12).");
    } finally {
        input.value = "";
    }
}