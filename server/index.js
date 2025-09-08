import express from 'express';
import csrf from 'csurf';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = 'segredo-super-seguro';

app.use(express.json());
app.use(cookieParser());
app.use(cors());

// Middleware CSRF com token em cookie
const csrfProtection = csrf({
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: 'strict'
  }
});

// Middleware de autenticação JWT
function authenticateJWT(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.sendStatus(401);

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.sendStatus(403);
  }
}

// Endpoint público para obter o token CSRF
app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Simulação de login (gera JWT)
app.post('/api/login', csrfProtection, (req, res) => {
  const { email, password } = req.body;

  // Validação básica
  if (email === 'user@site.com' && password === '123456') {
    const token = jwt.sign({ email }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token });
  }

  res.status(401).json({ error: 'Credenciais inválidas' });
});

// Endpoint protegido com JWT + CSRF
app.post('/api/protected', authenticateJWT, csrfProtection, (req, res) => {
  res.json({ message: 'Acesso concedido!', user: req.user });
});

// Endpoint para listar funções Lambda
app.get('/api/lambda/functions', authenticateJWT, async (req, res) => {
  try {
    const result = await lambdaService.listLambdaFunctions();
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('Erro ao processar requisição de funções Lambda:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Endpoint para obter custos das funções Lambda
app.get('/api/lambda/costs', authenticateJWT, async (req, res) => {
  try {
    const result = await lambdaService.getLambdaCosts();
    if (result.success) {
      res.json(result);
    } else {
      res.status(500).json(result);
    }
  } catch (error) {
    console.error('Erro ao processar requisição de custos Lambda:', error);
    res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
});

// Inicia o servidor
app.listen(PORT, () => {
  console.log(`Servidor backend rodando em http://localhost:${PORT}`);
});
