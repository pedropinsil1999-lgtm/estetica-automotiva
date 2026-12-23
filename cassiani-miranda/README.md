# Cassiani Miranda, esteticista

Site de uma página, em HTML, CSS e JS puros, sem build. Fontes e imagens ficam na própria pasta.

**Ideia:** "Miranda" vem do latim *mirandus*, "que merece ser admirada". O oval é um espelho: abre o site, vira a página ao rolar e reaparece nos tratamentos, na primeira visita e no retrato.

## Rodar

```bash
python3 -m http.server 8080
```

## Antes de publicar

Preencher em `js/config.js` (campo vazio não aparece no site):

- [ ] `whatsapp`: enquanto estiver vazio, os botões abrem o Direct do Instagram e copiam a mensagem
- [ ] `cidade`, `endereco`, `mapa`, `horarios`
- [ ] `foto`: retrato real da Cassiani, vertical (hoje aparece o monograma CM)
- [ ] `formacao` e `depoimentos`, só com informação real e autorizada

Conferir com a Cassiani, em `index.html`. São **rascunhos**, escritos sem acesso ao perfil dela:

- [ ] lista e descrição dos 6 tratamentos
- [ ] texto "Prazer, Cassiani", em primeira pessoa
- [ ] as 3 etapas da primeira visita
- [ ] respostas das dúvidas
- [ ] frase "Está no meu sobrenome..."

No `<head>`: trocar `og:image` pelo endereço completo do domínio.

Na Vercel, usar `cassiani-miranda` como *Root Directory*, sem comando de build.

## Fotos

Fotos de banco (licença Unsplash, uso comercial livre). As modelos não são clientes: não usar como resultado de tratamento. O ideal é trocar aos poucos por fotos reais, mantendo o nome do arquivo.

| Arquivo | Unsplash (`images.unsplash.com/photo-...`) |
|---|---|
| espelho | 1531746020798-e6953c6e8e04 |
| limpeza | 1761718209708-9ab9ba1c7252 |
| peeling | 1761718209835-c8586b7dcac0 |
| revitalizacao | 1643684391140-c5056cfd3436 |
| drenagem | 1712638932314-e2b185ca0930 |
| modeladora | 1741522509438-a120c0bb5e88 |
| relaxante | 1706795034830-de41aee06afa |
| pele (céu recolorido) | 1778517436057-4ed5f9fe95bd |
| textura | 1498843053639-170ff2122f35 |

Fontes: Ysabeau e Hanken Grotesk (SIL Open Font License).
