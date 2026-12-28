<?php
// Fonctions utilisées par contact.php. Ce fichier ne s'ouvre pas depuis le navigateur.
declare(strict_types=1);
require_once __DIR__ . '/phpmailer/Exception.php';
require_once __DIR__ . '/phpmailer/PHPMailer.php';
require_once __DIR__ . '/phpmailer/SMTP.php';

/** Dossier des messages, créé tout seul à côté du site et fermé aux visiteurs. */
function dossier_messages(): string
{
    foreach ([dirname(__DIR__), __DIR__] as $parent) {
        $d = $parent . '/messages-recus';
        if (!is_dir($d)) @mkdir($d, 0700);
        if (!is_dir($d) || !is_writable($d)) continue;
        if (!is_file("$d/.htaccess") && file_put_contents("$d/.htaccess", "Require all denied\n") === false) continue;
        if (!is_file("$d/cle.php")) file_put_contents("$d/cle.php", "<?php return '" . bin2hex(random_bytes(32)) . "';\n");
        return $d;
    }
    throw new RuntimeException('Aucun dossier ne peut recevoir les messages.');
}

/** Ouvre la base. Le fichier et la table se créent tout seuls la première fois. */
function ouvrir_base(string $dossier): PDO
{
    $pdo = new PDO("sqlite:$dossier/messages.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 10]);
    $pdo->exec('CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        recu_le TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        nom TEXT NOT NULL,
        email TEXT NOT NULL,
        organisation TEXT NOT NULL,
        objet TEXT NOT NULL,
        message TEXT NOT NULL,
        email_envoye INTEGER NOT NULL DEFAULT 0,
        origine TEXT NOT NULL
    )');
    return $pdo;
}

/** Envoie l'e-mail. Lève une exception si l'envoi échoue. */
function envoyer_email(array $cfg, string $objet, string $texte, string $repondre, string $nom): void
{
    $m = new PHPMailer\PHPMailer\PHPMailer(true);
    $m->CharSet = 'UTF-8';
    $m->Subject = $objet;
    $m->Body = $texte;
    $m->addAddress($cfg['destinataire']);
    $m->addReplyTo($repondre, $nom);
    // Google affiche le code par groupes de quatre lettres : les espaces ne comptent pas.
    $code = str_replace(' ', '', $cfg['code_gmail']);
    if ($code === '') {
        // Service d'envoi de Hostinger. L'expéditeur doit porter le nom de domaine du site.
        $domaine = preg_replace('/^www\./', '', strtolower($_SERVER['SERVER_NAME'] ?? ''));
        if (!filter_var("contact@$domaine", FILTER_VALIDATE_EMAIL)) throw new RuntimeException('Nom de domaine inconnu.');
        $m->isMail();
        $m->setFrom("contact@$domaine", 'Site Arouna Biko Bamba');
        $m->send();
        return;
    }
    $m->isSMTP();
    $m->Timeout = 15;
    $m->Host = $cfg['serveur_gmail'];
    $m->SMTPAuth = true;
    $m->Username = $cfg['destinataire'];
    $m->Password = $code;
    $m->setFrom($cfg['destinataire'], 'Site Arouna Biko Bamba');
    $m->SMTPKeepAlive = true;
    try {
        $m->Port = 465;
        $m->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS;
        $m->smtpConnect();
    } catch (Throwable $e) {
        // Code refusé : inutile d'insister. Port fermé : on essaie l'autre.
        if (str_contains($e->getMessage(), 'authenticate')) throw $e;
        $m->Port = 587;
        $m->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
        $m->smtpConnect();
    }
    $m->send();
    $m->smtpClose();
}
