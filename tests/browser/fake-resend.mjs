/** A Resend helyettesítője: elfogadja a levelet, a „hiba” szót tartalmazót visszautasítja. */
import { createServer } from 'node:http';

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const failed = body.includes('hiba');
  res.writeHead(failed ? 500 : 200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(failed ? { name: 'internal_server_error', message: 'teszt' } : { id: 'teszt' }));
}).listen(Number(process.env.PORT));
