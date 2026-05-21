const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'docs');
const htmlPath = path.join(outDir, 'siwa-code-documentation.html');
const pdfPath = path.join(outDir, 'siwa-code-documentation.pdf');

const files = [
  'index.js',
  'App.js',
  'src/lib/supabase.js',
  'src/context/LanguageContext.js',
  'src/context/ThemeContext.js',
  'src/context/AuthContext.js',
  'src/context/ShopContext.js',
  'src/navigation/StackNav.js',
  'src/navigation/TabsNav.js',
  'src/components/NotificationRegistration.js',
  'src/components/NetworkStatusBanner.js',
  'src/components/ScreenWrapper/index.js',
  'src/components/Header/index.js',
  'src/components/SideMenu/index.js',
  'src/components/BottomNav/index.js',
  'src/components/BarcodeScannerModal.js',
  'src/screens/Home/index.js',
  'src/screens/Dates/index.js',
  'src/screens/ProductDetails/index.js',
  'src/screens/ProductLink/index.js',
  'src/screens/Cart/index.js',
  'src/screens/Checkout/index.js',
  'src/screens/Wishlist/index.js',
  'src/screens/Account/index.js',
  'src/screens/Contact/index.js',
  'src/screens/About/index.js',
  'src/screens/StoreLocator/index.js',
  'src/screens/StoreLocator/StoreMap.js',
  'src/screens/StoreLocator/StoreMap.native.js',
  'src/screens/OwnerDashboard/index.js',
  'src/services/products.js',
  'src/services/orders.js',
  'src/services/wishlist.js',
  'src/services/messages.js',
  'src/services/notifications.js',
  'src/services/invoices.js',
  'src/services/currency.js',
  'src/services/haptics.js',
  'src/services/syncPower.js',
  'src/data/products.js',
  'app.json',
  'babel.config.js',
  'metro.config.js',
  'package.json',
  'supabase-schema.sql',
  'supabase-products-seed.sql',
];

const descriptions = {
  'index.js': 'Registers the Expo/React Native application so the native runtime can start App.js.',
  'App.js': 'Builds the root app tree. It configures deep links, registers notifications, shows network status, then wraps navigation with language, theme, authentication, and shop providers.',
  'src/lib/supabase.js': 'Creates the Supabase client, checks whether Supabase environment variables exist, and provides auth storage that works on web and native devices.',
  'src/context/LanguageContext.js': 'Stores the selected language, loads the device language on first run, persists the user choice, and exposes the translation helper t().',
  'src/context/ThemeContext.js': 'Stores light/dark/system theme preference, persists it, and exposes the active color palette to screens and components.',
  'src/context/AuthContext.js': 'Owns sign in, sign up, Google OAuth, password reset, profile updates, MFA, admin detection, and auth callback handling.',
  'src/context/ShopContext.js': 'Owns cart, wishlist, totals, stock limits, order submission, local cart storage, Supabase wishlist sync, and realtime stock updates.',
  'src/navigation/StackNav.js': 'Chooses the main navigation stack. It waits for auth loading, sends admins to the owner dashboard, and sends customers to the store flow.',
  'src/navigation/TabsNav.js': 'Defines the hidden bottom-tab navigator for Home, Cart, Wishlist, and Account. The custom BottomNav component provides the visible navigation.',
  'src/components/NotificationRegistration.js': 'Registers the logged-in user device for push notifications.',
  'src/components/NetworkStatusBanner.js': 'Watches network connectivity and displays an offline banner when the device loses internet access.',
  'src/components/ScreenWrapper/index.js': 'Provides the common screen layout: header, side menu, scroll/page container, and bottom navigation.',
  'src/components/Header/index.js': 'Renders the top header, menu button, settings modal, language/theme controls, and authentication action.',
  'src/components/SideMenu/index.js': 'Renders the slide-out app menu with navigation shortcuts, cart/wishlist badges, language controls, and auth/admin actions.',
  'src/components/BottomNav/index.js': 'Renders the custom bottom navigation bar and shows badges for cart and wishlist counts.',
  'src/components/BarcodeScannerModal.js': 'Shows the camera scanner modal, requests camera permission, and returns scanned barcode values to the calling screen.',
  'src/screens/Home/index.js': 'Displays the storefront home screen with hero slides, category shortcuts, offer sections, and featured products loaded from Supabase.',
  'src/screens/Dates/index.js': 'Displays the product listing screen for all products or a selected category, supports offline cached products, wishlist, cart, and realtime stock updates.',
  'src/screens/ProductDetails/index.js': 'Displays one product, handles configurable options such as size or package, recalculates price, and adds the configured product to cart or wishlist.',
  'src/screens/ProductLink/index.js': 'Handles deep links like siwa://product/:productId by fetching the product and navigating to its details page.',
  'src/screens/Cart/index.js': 'Displays cart items, quantity controls, totals, checkout navigation, wishlist moves, and empty-cart state.',
  'src/screens/Checkout/index.js': 'Collects customer delivery details, submits the order through ShopContext, clears the cart, and can create/share an invoice PDF.',
  'src/screens/Wishlist/index.js': 'Displays saved wishlist products and allows moving items to the cart or removing them.',
  'src/screens/Account/index.js': 'Handles customer authentication, profile editing, password/MFA features, and the customer order history.',
  'src/screens/Contact/index.js': 'Displays the contact form and saves customer messages to Supabase.',
  'src/screens/About/index.js': 'Displays brand/about content, gallery cards, values, and links to other store sections.',
  'src/screens/StoreLocator/index.js': 'Requests location permission, calculates the nearest configured store, shows stores on a map, and opens directions.',
  'src/screens/StoreLocator/StoreMap.js': 'Web fallback for the store map when native maps are not available.',
  'src/screens/StoreLocator/StoreMap.native.js': 'Native map implementation using react-native-maps with store and user markers.',
  'src/screens/OwnerDashboard/index.js': 'Admin dashboard for orders, order statuses, contact messages, product creation/editing, image upload, barcode scanning, stock, and push promotions.',
  'src/services/products.js': 'Supabase product service. It fetches, caches, normalizes, creates, updates, deletes, uploads images, searches by barcode/id, and subscribes to stock updates.',
  'src/services/orders.js': 'Supabase order service. It creates orders through the database RPC, updates status, and fetches all/customer orders.',
  'src/services/wishlist.js': 'Supabase wishlist service for loading, saving, and deleting wishlist items.',
  'src/services/messages.js': 'Supabase contact-message service for saving customer messages, reading admin inbox messages, and marking them as read.',
  'src/services/notifications.js': 'Push-notification service. It registers Expo push tokens, loads user tokens, and sends Expo push messages.',
  'src/services/invoices.js': 'Builds invoice HTML, converts it to a PDF with expo-print, and opens the native share sheet.',
  'src/services/currency.js': 'Detects locale/currency settings and formats EGP prices into the device currency.',
  'src/services/haptics.js': 'Small wrappers around Expo haptics for light, success, and warning feedback.',
  'src/services/syncPower.js': 'Checks battery level/state to decide whether background sync work is allowed.',
  'src/data/products.js': 'Local product/category seed data used as static reference data and fallback product definitions.',
  'app.json': 'Expo app configuration including app name, scheme, orientation, splash/icon assets, plugins, and platform options.',
  'babel.config.js': 'Babel configuration for Expo and React Native Reanimated.',
  'metro.config.js': 'Metro bundler configuration used by Expo.',
  'package.json': 'Project metadata, scripts, and runtime dependencies.',
  'supabase-schema.sql': 'Database schema for profiles, products, orders, wishlist, contact messages, push tokens, storage policies, realtime, and stock-safe order creation.',
  'supabase-products-seed.sql': 'Seed data that inserts or updates the initial product catalog in Supabase.',
};

const sequence = [
  ['1. Native launch', 'Expo starts from index.js and loads App.js.'],
  ['2. Global providers', 'App.js wraps the app in LanguageProvider, ThemeProvider, AuthProvider, and ShopProvider.'],
  ['3. Platform services', 'NotificationRegistration registers push tokens and NetworkStatusBanner watches connectivity.'],
  ['4. Navigation decision', 'StackNav waits for authentication. Admin users enter OwnerDashboard; customers enter the tab/store flow.'],
  ['5. Store browsing', 'Home and Dates load products through services/products.js, using Supabase when online and cached products when needed.'],
  ['6. Product actions', 'ProductDetails configures product options, then ShopContext adds items to cart or wishlist while respecting stock.'],
  ['7. Cart and checkout', 'Cart edits quantities. Checkout sends customer details to ShopContext, which calls services/orders.js to create the order.'],
  ['8. Customer account', 'Account uses AuthContext for auth/profile/MFA and services/orders.js for order history.'],
  ['9. Admin operations', 'OwnerDashboard uses services for orders, products, messages, notifications, and product images.'],
  ['10. Database layer', 'Supabase SQL defines tables, security policies, storage rules, realtime, and the stock-safe order RPC.'],
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function languageFor(file) {
  if (file.endsWith('.sql')) return 'sql';
  if (file.endsWith('.json')) return 'json';
  return 'javascript';
}

function fileStats(source) {
  const lines = source.split(/\r?\n/).length;
  const exports = [...source.matchAll(/\bexport\s+(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/g)].map((match) => match[1]);
  const functions = [...source.matchAll(/\b(?:async\s+)?function\s+([A-Za-z0-9_]+)/g)].map((match) => match[1]);
  const componentNames = [...source.matchAll(/export\s+default\s+function\s+([A-Za-z0-9_]+)/g)].map((match) => match[1]);
  return { lines, exports, functions, componentNames };
}

function renderStats(stats) {
  const parts = [`${stats.lines} lines`];
  if (stats.componentNames.length) parts.push(`main component: ${stats.componentNames.join(', ')}`);
  if (stats.exports.length) parts.push(`exports: ${stats.exports.join(', ')}`);
  if (!stats.exports.length && stats.functions.length) parts.push(`functions: ${stats.functions.slice(0, 8).join(', ')}`);
  return parts.join(' | ');
}

const sections = files
  .filter((file) => fs.existsSync(path.join(root, file)))
  .map((file, index) => {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const stats = fileStats(source);
    return `
      <section class="file-section">
        <h2>${index + 1}. ${escapeHtml(file)}</h2>
        <p class="description">${escapeHtml(descriptions[file] || 'Project source file.')}</p>
        <p class="meta">${escapeHtml(renderStats(stats))}</p>
        <pre><code class="language-${languageFor(file)}">${escapeHtml(source)}</code></pre>
      </section>
    `;
  })
  .join('\n');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Siwa Code Documentation</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      color: #111827;
      background: #ffffff;
      font-family: Arial, Helvetica, sans-serif;
      line-height: 1.45;
    }
    .cover {
      min-height: 92vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-bottom: 4px solid #111827;
      page-break-after: always;
    }
    h1 {
      margin: 0 0 14px;
      font-size: 42px;
      letter-spacing: 0;
    }
    .subtitle {
      max-width: 680px;
      font-size: 18px;
      color: #374151;
    }
    .small {
      margin-top: 30px;
      color: #6b7280;
      font-size: 12px;
    }
    h2 {
      margin: 0 0 8px;
      font-size: 22px;
      color: #111827;
    }
    h3 {
      margin: 22px 0 8px;
      font-size: 16px;
    }
    .toc, .flow, .note {
      page-break-after: always;
    }
    .toc ul, .flow ol {
      margin: 10px 0 0;
      padding-left: 24px;
    }
    .toc li, .flow li {
      margin: 6px 0;
    }
    .file-section {
      page-break-before: always;
    }
    .description {
      margin: 0 0 6px;
      color: #1f2937;
      font-size: 14px;
    }
    .meta {
      margin: 0 0 12px;
      color: #6b7280;
      font-size: 11px;
    }
    pre {
      margin: 0;
      padding: 12px;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      background: #f3f4f6;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 8.8px;
      line-height: 1.35;
      font-family: Consolas, "Courier New", monospace;
    }
    code { font-family: inherit; }
  </style>
</head>
<body>
  <section class="cover">
    <h1>Siwa Code Documentation</h1>
    <p class="subtitle">A sequenced walkthrough of the Expo React Native app, followed by every main project source file with a short explanation and the full code.</p>
    <p class="small">Generated from the local workspace. Excluded generated/private items: node_modules, dist, .expo, .idea, assets, package-lock.json, and .env.</p>
  </section>

  <section class="flow">
    <h2>Application Sequence</h2>
    <ol>
      ${sequence.map(([title, body]) => `<li><strong>${escapeHtml(title)}</strong>: ${escapeHtml(body)}</li>`).join('\n')}
    </ol>
  </section>

  <section class="toc">
    <h2>Files Included</h2>
    <ul>
      ${files.filter((file) => fs.existsSync(path.join(root, file))).map((file) => `<li>${escapeHtml(file)} - ${escapeHtml(descriptions[file] || '')}</li>`).join('\n')}
    </ul>
  </section>

  ${sections}
</body>
</html>`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(htmlPath, html, 'utf8');

function sanitizePdfText(value) {
  return String(value)
    .replace(/\r/g, '')
    .replace(/\t/g, '  ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '?');
}

function wrapLine(line, maxChars) {
  const value = sanitizePdfText(line);
  if (value.length <= maxChars) return [value];
  const chunks = [];
  let remaining = value;
  while (remaining.length > maxChars) {
    chunks.push(remaining.slice(0, maxChars));
    remaining = remaining.slice(maxChars);
  }
  chunks.push(remaining);
  return chunks;
}

function escapePdfText(value) {
  return sanitizePdfText(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function addWrapped(lines, text, maxChars, prefix = '') {
  String(text).split(/\n/).forEach((line) => {
    wrapLine(`${prefix}${line}`, maxChars).forEach((wrapped) => lines.push(wrapped));
  });
}

function buildPdfLines() {
  const lines = [];
  lines.push('Siwa Code Documentation');
  lines.push('Generated from the local workspace.');
  lines.push('Excluded generated/private items: node_modules, dist, .expo, .idea, assets, package-lock.json, and .env.');
  lines.push('');
  lines.push('Application Sequence');
  sequence.forEach(([title, body]) => addWrapped(lines, `${title}: ${body}`, 100));
  lines.push('');
  lines.push('Files Included');
  files
    .filter((file) => fs.existsSync(path.join(root, file)))
    .forEach((file) => addWrapped(lines, `${file} - ${descriptions[file] || 'Project source file.'}`, 100));
  files
    .filter((file) => fs.existsSync(path.join(root, file)))
    .forEach((file, index) => {
      const source = fs.readFileSync(path.join(root, file), 'utf8');
      const stats = fileStats(source);
      lines.push('');
      lines.push('='.repeat(100));
      addWrapped(lines, `${index + 1}. ${file}`, 100);
      addWrapped(lines, descriptions[file] || 'Project source file.', 100);
      addWrapped(lines, renderStats(stats), 100);
      lines.push('-'.repeat(100));
      addWrapped(lines, source, 100);
    });
  return lines;
}

function createPdf(outputPath, rawLines) {
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 36;
  const fontSize = 8;
  const lineHeight = 10.5;
  const linesPerPage = Math.floor((pageHeight - margin * 2) / lineHeight);
  const pages = [];

  for (let i = 0; i < rawLines.length; i += linesPerPage) {
    pages.push(rawLines.slice(i, i + linesPerPage));
  }

  const objects = [];
  const addObject = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObject('<< /Type /Catalog /Pages 2 0 R >>');
  const pagesId = addObject('');
  const fontId = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');
  const pageIds = [];

  pages.forEach((pageLines) => {
    const commands = ['BT', `/F1 ${fontSize} Tf`, `${margin} ${pageHeight - margin} Td`];
    pageLines.forEach((line, index) => {
      if (index > 0) commands.push(`0 -${lineHeight} Td`);
      commands.push(`(${escapePdfText(line)}) Tj`);
    });
    commands.push('ET');
    const stream = commands.join('\n');
    const contentId = addObject(`<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream`);
    const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  });

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  fs.writeFileSync(outputPath, Buffer.from(pdf, 'ascii'));
}

createPdf(pdfPath, buildPdfLines());
console.log(htmlPath);
console.log(pdfPath);
