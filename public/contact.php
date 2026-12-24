<?php
// Reçoit le formulaire de la page Contact et envoie le message par email.
// Les adresses sont dans contact-config.php, posé à côté sur le serveur et jamais
// dans le dépôt. Ouvert depuis un navigateur, il n'affiche rien. Voir README.md.
declare(strict_types=1);

const SUJETS = ['Une retraite ou un séjour', 'Une première visite', 'L’adhésion ou un don', 'Autre chose'];
const MAX_PAR_HEURE = 5;

function repondre(int $code, string $texte): never
{
    http_response_code($code);
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $code === 200, 'texte' => $texte], JSON_UNESCAPED_UNICODE);
        exit;
    }
    // Sans JavaScript, le navigateur affiche cette page simple.
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Contact | Bodhicharya France</title>'
        . '<body style="font:1.1rem/1.6 sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem"><h1>Contact</h1><p>'
        . htmlspecialchars($texte) . '</p><p><a href="/contact/">Retour à la page Contact</a></p></body></html>';
    exit;
}

function champ(string $nom): string
{
    $v = $_POST[$nom] ?? '';
    return is_string($v) && mb_check_encoding($v, 'UTF-8') ? trim($v) : '';
}

function entete(string $texte): string
{
    return '=?UTF-8?B?' . base64_encode($texte) . '?=';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /contact/', true, 303);
    exit;
}
$origine = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
if ($origine && $origine !== parse_url('http://' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    repondre(403, 'Ce message ne vient pas de notre site. Il n’a pas été envoyé.');
}
// Champ caché que seuls les robots remplissent : on fait comme si tout allait bien.
if (champ('site') !== '') {
    repondre(200, 'Merci, votre message est envoyé.');
}

// Une ligne ne doit jamais contenir de retour, pour ne pas ajouter d'en-têtes à l'email.
$nom = mb_substr(preg_replace('/[\p{C}\s]+/u', ' ', champ('nom')) ?? '', 0, 100);
$email = champ('email');
$sujet = in_array(champ('sujet'), SUJETS, true) ? champ('sujet') : 'Autre chose';
$texte = champ('texte');
if (strlen($email) > 200 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    repondre(422, 'Vérifiez votre adresse email, par exemple nom@exemple.fr. Le message n’est pas envoyé.');
}
if ($texte === '' || mb_strlen($texte) > 5000) {
    repondre(422, 'Écrivez un message de 5 000 caractères au maximum. Le message n’est pas envoyé.');
}

$config = @include __DIR__ . '/contact-config.php';
if (!is_array($config) || empty($config['vers']) || empty($config['de']) || empty($config['smtp']) || empty($config['motdepasse'])) {
    error_log('contact.php : contact-config.php manque ou est incomplet');
    repondre(503, 'Le formulaire ne marche pas pour le moment. Écrivez-nous ou appelez-nous avec les coordonnées de la page Contact.');
}

// Limite par visiteur. Seule une empreinte de l'adresse IP est gardée, une heure au plus.
$fichier = sys_get_temp_dir() . '/contact-' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $config['vers'] . __DIR__);
$recents = array_filter(
    array_map('intval', explode("\n", (string) @file_get_contents($fichier))),
    fn (int $t): bool => $t > time() - 3600,
);
if (count($recents) >= MAX_PAR_HEURE) {
    repondre(429, 'Vous avez déjà envoyé plusieurs messages. Réessayez dans une heure ou téléphonez-nous.');
}

$corps = "Message envoyé depuis le site.\n\nNom : " . ($nom !== '' ? $nom : 'non indiqué')
    . "\nEmail : $email\nSujet : $sujet\n\n$texte\n";
$message = implode("\r\n", [
    'Date: ' . date(DATE_RFC2822),
    'Message-ID: <' . bin2hex(random_bytes(16)) . strrchr($config['de'], '@') . '>',
    'From: ' . entete('Site Bodhicharya France') . " <{$config['de']}>",
    "To: <{$config['vers']}>",
    "Reply-To: <$email>",
    'Subject: ' . entete("[Site] $sujet"),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    chunk_split(base64_encode($corps)),
]);
// Envoi par la vraie boîte mail : la fonction mail() ne marche pas sur cet hébergement.
$flux = fopen('php://temp', 'r+');
fwrite($flux, $message);
rewind($flux);
$envoi = curl_init($config['smtp']);
curl_setopt_array($envoi, [
    CURLOPT_USERNAME => $config['de'],
    CURLOPT_PASSWORD => $config['motdepasse'],
    CURLOPT_MAIL_FROM => "<{$config['de']}>",
    CURLOPT_MAIL_RCPT => ["<{$config['vers']}>"],
    CURLOPT_UPLOAD => true,
    CURLOPT_INFILE => $flux,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 20,
]);
if (curl_exec($envoi) === false) {
    error_log('contact.php : envoi refusé, ' . curl_error($envoi));
    repondre(502, 'Le message n’est pas parti. Écrivez-nous ou appelez-nous avec les coordonnées de la page Contact.');
}
@file_put_contents($fichier, implode("\n", [...$recents, time()]), LOCK_EX);
repondre(200, 'Merci, votre message est envoyé. Le secrétariat vous répondra par email.');
