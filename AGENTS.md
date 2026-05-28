# Halo E-Commerce - Guía de Configuración Completa

## Estructura del Proyecto

```
halo-ecommerce/
├── index.html              # Home con hero impactante
├── nosotros.html           # Página "Sobre Nosotros"
├── tienda.html             # Catálogo con filtros + búsqueda
├── producto.html           # Detalle de producto (?id=)
├── contacto.html           # Formulario de contacto
├── ubicacion.html          # Mapa de Google Maps
├── carrito.html            # Carrito + checkout
├── 404.html                # Página de error
├── vercel.json             # Configuración de Vercel
├── AGENTS.md               # Este archivo
│
├── auth/
│   ├── login.html          # Inicio de sesión
│   ├── register.html       # Registro
│   ├── verify.html         # Verificación de email
│   └── recovery.html       # Recuperar contraseña
│
├── admin/
│   ├── dashboard.html      # Panel de administración
│   ├── css/
│   │   └── admin.css       # Estilos del admin
│   └── js/
│       └── dashboard.js    # Lógica del admin (CRUD)
│
├── css/
│   └── style.css           # Estilos principales (tema Halo)
│
├── js/
│   ├── supabase-client.js  # Cliente Supabase
│   ├── auth.js             # Autenticación + MFA
│   ├── auth-forms.js       # Manejo de formularios auth
│   ├── cart.js             # Carrito (localStorage + Supabase)
│   ├── carrito.js          # Renderizado del carrito + checkout
│   ├── chatbot.js          # Chatbot estilo Cortana
│   ├── accessibility.js    # Barra de accesibilidad
│   ├── main.js             # Funciones compartidas
│   ├── tienda.js           # Catálogo y filtros
│   ├── producto.js         # Detalle de producto
│   └── contacto.js         # Formulario de contacto
│
└── assets/                 # (opcional) imágenes locales
```

---

## 1. Configuración de Supabase

### 1.1 Crear Proyecto
1. Ve a [supabase.com](https://supabase.com) e inicia sesión.
2. Crea un nuevo proyecto: "halo-ecommerce".
3. Guarda la **URL del proyecto** y la **Anon Key** (pública) de Settings > API.

### 1.2 Configurar en `js/supabase-client.js`
```js
const SUPABASE_URL = 'https://TU-PROYECTO.supabase.co';
const SUPABASE_ANON_KEY = 'tu-anon-key-aqui';
```

### 1.3 Crear Tablas en SQL Editor
Ejecuta este SQL en Supabase SQL Editor:

```sql
-- Tabla de perfiles de usuario
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de productos
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category TEXT,
  image_url TEXT,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de carrito
CREATE TABLE cart_items (
  user_id UUID REFERENCES auth.users PRIMARY KEY,
  items JSONB DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de pedidos
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  customer_email TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  total DECIMAL(10,2),
  item_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de mensajes de contacto
CREATE TABLE contact_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  email TEXT,
  subject TEXT,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 1.4 Configurar RLS (Row Level Security)
Ejecuta estas políticas en SQL Editor:

```sql
-- Habilitar RLS en todas las tablas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Perfiles visibles para admins" ON profiles
  FOR SELECT USING (auth.jwt() ->> 'role' = 'admin' OR auth.uid() = id);
CREATE POLICY "Usuarios crean su perfil" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Usuarios actualizan su perfil" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Políticas para products (público lectura, admin escritura)
CREATE POLICY "Productos visibles para todos" ON products
  FOR SELECT USING (true);
CREATE POLICY "Solo admins crean productos" ON products
  FOR INSERT WITH CHECK (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Solo admins actualizan productos" ON products
  FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Solo admins eliminan productos" ON products
  FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Políticas para cart_items
CREATE POLICY "Usuarios ven su carrito" ON cart_items
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuarios modifican su carrito" ON cart_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuarios actualizan su carrito" ON cart_items
  FOR UPDATE USING (auth.uid() = user_id);

-- Políticas para orders
CREATE POLICY "Usuarios ven sus pedidos" ON orders
  FOR SELECT USING (auth.uid() = user_id OR auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Usuarios crean pedidos" ON orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Solo admins actualizan pedidos" ON orders
  FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');

-- Políticas para contact_messages
CREATE POLICY "Todos pueden enviar mensajes" ON contact_messages
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Solo admins leen mensajes" ON contact_messages
  FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');
```

### 1.5 Crear Trigger para perfiles automáticos
```sql
-- Función para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    COALESCE(new.raw_user_meta_data ->> 'role', 'user')
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### 1.6 Crear Usuarios de Prueba
En Authentication > Users, haz clic en "Add User" y crea:

1. **Cliente**: `cliente@prueba.com` / `123456`
2. **Admin**: `admin@prueba.com` / `admin123`

Luego en la tabla `profiles`, asigna el rol `admin` al usuario admin:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'admin@prueba.com';
```

### 1.7 Insertar Productos de Ejemplo
```sql
INSERT INTO products (name, description, price, category, image_url, stock) VALUES
('Armadura Mjolnir Mark VI', 'Réplica oficial de la armadura del Jefe Maestro.', 299.99, 'armaduras', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', 10),
('Casco Spartan RECON', 'Casco táctico RECON de edición limitada.', 199.99, 'armaduras', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', 15),
('Rifle de Asalto MA5B', 'Fusil de asalto estándar de la UNSC.', 149.99, 'armas', 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=400', 20),
('Espada de Energía Covenant', 'Réplica de la Energy Sword.', 249.99, 'armas', 'https://images.unsplash.com/photo-1587923623987-c7e4083beb23?w=400', 5),
('Figura Jefe Maestro 30cm', 'Figura coleccionable articulada.', 79.99, 'figuras', 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400', 30),
('Figura Cortana', 'Figura de la IA Cortana con base LED.', 69.99, 'figuras', 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400', 25),
('Playera UNSC Spartan', 'Playera oficial UNSC.', 34.99, 'ropa', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 50),
('Gorra Halo Legendaria', 'Gorra bordada con logo Halo.', 24.99, 'ropa', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400', 40);
```

### 1.8 Habilitar Autenticación con Email
En Authentication > Settings:
- **Confirmar email**: ON (obligatorio para verificación)
- **Secure email change**: ON
- **SMTP**: Configura con tu proveedor de email (SendGrid, Resend, etc.)

### 1.9 Configurar MFA (2FA con TOTP)
En Authentication > Settings > Multi-Factor Authentication:
- Habilitar MFA
- Elegir "App Authenticator" (TOTP)
- Se puede activar desde el perfil de usuario después del login

---

## 2. Configurar EmailJS (Formulario de Contacto)

1. Ve a [emailjs.com](https://www.emailjs.com/) y regístrate (gratuito).
2. Crea un **Email Service** (conecta Gmail, Outlook, etc.).
3. Crea un **Email Template** con variables: `from_name`, `from_email`, `subject`, `message`.
4. Ve a Account > API Keys y copia tu **Public Key** (User ID) y **Service ID**.
5. En `contacto.html`, actualiza los valores:
```html
<script type="text/javascript"
  src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js">
</script>
```

Y en `js/contacto.js` reemplaza:
```js
await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', { ... }, 'YOUR_USER_ID');
```

---

## 3. Configurar Google reCAPTCHA v3

1. Ve a [developers.google.com/recaptcha](https://developers.google.com/recaptcha).
2. Crea una nueva key de tipo **reCAPTCHA v3**.
3. Copia la **Site Key**.
4. En cada página con formulario (login, register, contacto), reemplaza:
```html
<div class="g-recaptcha" data-sitekey="YOUR_RECAPTCHA_SITE_KEY" data-theme="dark"></div>
```
con tu Site Key real.

---

## 4. Configurar Google Maps

1. Ve a [console.cloud.google.com](https://console.cloud.google.com/).
2. Crea un proyecto y habilita **Maps Embed API**.
3. Crea una API Key en Credenciales.
4. En `ubicacion.html`, reemplaza el src del iframe por tu API key:
```
https://www.google.com/maps/embed/v1/place?key=TU_API_KEY&q=New+York
```

Opcional: usa el embed básico (ya incluido) que no requiere API key, solo actualiza la ubicación si lo deseas.

---

## 5. Desplegar en Vercel

### Opción 1: Desde GitHub
1. Sube el proyecto a un repositorio de GitHub.
2. Ve a [vercel.com](https://vercel.com) y haz clic en "New Project".
3. Importa tu repositorio.
4. **No necesitas configuración adicional** - Vercel detecta automáticamente los archivos estáticos.
5. Haz clic en "Deploy".
6. Tu sitio estará disponible en `https://tu-proyecto.vercel.app`.

### Opción 2: Desde CLI de Vercel
```bash
# Instalar Vercel CLI
npm install -g vercel

# Navegar al proyecto
cd halo-ecommerce

# Desplegar
vercel --prod
```

### Variables de Entorno en Vercel (opcional)
Si quieres mantener las claves seguras, en Vercel > Project Settings > Environment Variables, agrega:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`

Luego modifica `supabase-client.js` para leer de `process.env` en lugar de valores hardcodeados (requiere cambiar a serverless functions, no necesario para MVP estático).

---

## 6. Funcionalidades Implementadas

| Funcionalidad | Estado |
|---|---|
| Autenticación Supabase (registro, login, logout) | ✅ |
| Verificación de email | ✅ |
| MFA (2FA con TOTP) | ✅ |
| Productos visibles sin login | ✅ |
| Carrito persistente (localStorage + Supabase) | ✅ |
| Catálogo con filtros, búsqueda, ordenamiento | ✅ |
| Dashboard admin (CRUD productos, pedidos) | ✅ |
| Checkout simulado | ✅ |
| Chatbot Cortana | ✅ |
| Video promocional con subtítulos | ✅ |
| Formulario de contacto (EmailJS + Supabase) | ✅ |
| reCAPTCHA en login, register y contacto | ✅ |
| Accesibilidad (alto contraste, texto, voz, etc.) | ✅ |
| Dark mode completo | ✅ |
| 100% responsive | ✅ |
| Diseño Halo sci-fi militar | ✅ |

---

## 7. Personalización

### Colores del Tema
En `css/style.css`, edita las variables CSS:
```css
:root {
  --primary: #99d21b;        /* Verde Halo */
  --primary-glow: rgba(153,210,27,0.4);
  --covenant: #ff6b35;       /* Naranja Covenant */
  --bg-primary: #0a0a0a;     /* Fondo negro */
  --bg-card: #1a1a2e;        /* Tarjetas gris metálico */
  /* ... más variables */
}
```

### Chatbot
Para expandir el conocimiento de Cortana, edita el objeto `knowledge` en `js/chatbot.js`.

### Productos
Los productos se cargan desde Supabase. Si Supabase no está configurado, caen a datos de demostración definidos en `js/tienda.js`.

---

## 8. Pruebas Rápidas

1. Abre `index.html` directamente en el navegador (o despliega en Vercel).
2. Navega por las páginas usando el menú superior.
3. Sin login: puedes ver productos, agregar al carrito, usar el chatbot.
4. Regístrate o usa `admin@prueba.com` / `admin123` para acceder al admin.
5. En el admin, crea/edita/elimina productos y gestiona pedidos.
6. Prueba la accesibilidad con los botones de la barra lateral izquierda (A+, A-, contraste, grises, voz).
7. Haz clic en el ícono de chat (abajo a la derecha) para hablar con Cortana.
