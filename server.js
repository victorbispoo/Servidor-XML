    import express from "express";
    import cors from "cors";
    // import o body-parser- usado para interpretar o corpo (body) das 
    // requisições, neste caso XML
    import bodyParser from "body-parser";
    //server para converter XML em JSON e JSON em XML
    import {parseStringPromise, Builder} from "xml2js"

    const app = express();
    app.use(cors());
    app.use(bodyParser.text({type:"application/xml"}))
    // informa que o body das requisições sera texto do tipo "application/xml" XML

    // Essa função recebe o objeto JavaScript e converte para o XML
    const jsonParaXml = (obj, root = "response" )=>{
        // cria um builder configurado para montar XML com cabeçalho padrao UTF-8
        const builder = new Builder({
            rootName: root, // Define o nome da tag raiz : <response> </response>
            xmldec:{version: "1.0", encoding: "UTF-8"}
        })
        return builder.buildObject(obj)
    }

    app.get("/", (req, res)=>{
        const mensagem = {
            message: "Servidor XML funcionando",
            autor: "Victor Bispo",
            linguagem: "XML"
        };
        res.type("application/xml").send(jsonParaXml(mensagem))
    });

    let clientes = []
    let idCliente = 1;

    let compras = []
    let idCompra = 1;
    app.post("/clientes",async (req, res)=>{
    try {
            const xmlData = await parseStringPromise(req.body);

        const cliente = xmlData?.cliente || {}
        console.log(cliente)
        const nome = cliente.nome?.[0]
        const email = cliente.email?.[0]
        const novoCliente = {
            id: idCliente++,
            nome,
            email
        }
        clientes.push({novoCliente})
        res.status(201).type("application/xml").send(jsonParaXml({message: "Cliente cadastrado", cliente: novoCliente}, "resposta"))
    } catch (error) {
        res.status(400).type("application/xml").send(jsonParaXml({error: "XML inválido"}, "resposta"))
    }
    })

    app.get("/clientes", (req, res)=>{
        res.type("application/xml").send(jsonParaXml({clientes: {cliente: clientes}}))
    })
    app.post("/compras", async (req, res)=>{
        try {
            const xmlData = await parseStringPromise(req.body);
            const compra = xmlData?.compra || {}

            console.log(compra)
            const produto = compra.produto?.[0]
            const valor = compra.valor?.[0]
            const clienteId = Number(compra.clienteId?.[0])
            const cliente = clientes.find(c => c.novoCliente.id == clienteId)
            if (!cliente) {
                res.status(404).type("application/xml").send(jsonParaXml({error: "Cliente não encontrado"}, "resposta"))
                return
            }
            const novaCompra = { id: idCompra++, produto, valor, clienteId  }
            compras.push({novaCompra})
            res.status(201).type("application/xml").send(jsonParaXml({message: "Compra registrada", compra: novaCompra}, "resposta"))
        }
        catch (error) {
            res.status(400).type("application/xml").send(jsonParaXml({error: "XML inválido"}, "resposta"))
        }})

    app.get("/compras", (req, res)=>{
        res.type("application/xml").send(jsonParaXml({compras: {compra: compras}}))
    })
    const PORTA = 3000
    //inicializador do servidor 
    app.listen(PORTA , ()=>{
        console.log(`Servidor rodando na em http://localhost:${PORTA}`)
    })