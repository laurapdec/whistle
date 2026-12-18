# Whistle

Aprenda a reconhecer os pássaros do Brasil pelo canto. Projeto de hobby, sem fins comerciais.

    npm install
    npm run dev        # abre o app
    npm test           # testes
    npm run build      # site estático em dist/
    npm run catalogo   # refaz src/catalogo.json e public/midia (precisa de ffmpeg)

O progresso fica no navegador de cada pessoa. Não há servidor: o ranking de amigos usa links
(`#amigo=...`) que levam nome e placar do dia em que foram enviados.

Para revisar os áudios, abra o app com `#revisar` no fim do endereço.

Cantos e fotos vêm do iNaturalist, sob licenças Creative Commons. Várias proíbem uso comercial (NC),
então o app não pode ser vendido nem ter anúncios com este catálogo. Os créditos ficam em `src/catalogo.json`.
