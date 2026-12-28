<?php
// Reçoit le formulaire de contact : enregistre le message, puis l'envoie par e-mail.
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function repondre(int $code, array $corps): never {
    http_response_code($code);
    exit(json_encode($corps, JSON_UNESCAPED_UNICODE));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') repondre(405, ['ok' => false]);
// Le format JSON empêche un autre site d'envoyer le formulaire à la place d'un visiteur.
if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) repondre(415, ['ok' => false]);

$recu = json_decode((string) file_get_contents('php://input', false, null, 0, 60000), true);
if (!is_array($recu)) repondre(400, ['ok' => false]);
$champ = fn (string $n): string => is_string($recu[$n] ?? null) ? trim($recu[$n]) : '';
// Les champs d'une seule ligne ne gardent aucun retour à la ligne.
$ligne = fn (string $n): string => trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $champ($n)));

if ($champ('site_web') !== '') repondre(200, ['ok' => true]); // champ piège : un robot l'a rempli
$m = ['nom' => $ligne('nom'), 'email' => $ligne('email'), 'organisation' => $ligne('organisation'), 'objet' => $ligne('objet'), 'message' => $champ('message')];
foreach (['nom' => [2, 120], 'email' => [5, 200], 'organisation' => [0, 160], 'objet' => [2, 160], 'message' => [10, 5000]] as $n => [$min, $max]) {
    $taille = mb_strlen($m[$n], 'UTF-8');
    if ($taille < $min || $taille > $max) repondre(422, ['ok' => false, 'erreur' => 'Vérifiez les champs du formulaire.']);
}
if (!filter_var($m['email'], FILTER_VALIDATE_EMAIL)) repondre(422, ['ok' => false, 'erreur' => 'Vérifiez votre adresse e-mail.']);

$cfg = require __DIR__ . '/contact-config.php';
require __DIR__ . '/contact-envoi.php';

$texte = "Nouveau message depuis votre site\n\nNom : {$m['nom']}\nE-mail : {$m['email']}\n"
    . ($m['organisation'] !== '' ? "Organisation : {$m['organisation']}\n" : '')
    . "Objet : {$m['objet']}\n\n{$m['message']}\n\n--\nPour répondre, écrivez à {$m['email']}\n";

// 1. Enregistrement, dans la base et dans messages.txt, facile à lire depuis Hostinger.
$pdo = null;
$id = 0;
$garde = false;
$trop = false;
try {
    $dossier = dossier_messages();
    try {
        $pdo = ouvrir_base($dossier);
        // Au plus 5 messages par heure et par connexion. L'adresse IP n'est pas gardée en clair.
        $origine = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', (string) require "$dossier/cle.php");
        $q = $pdo->prepare("SELECT COUNT(*) FROM messages WHERE origine = ? AND recu_le > datetime('now', '-1 hour')");
        $q->execute([$origine]);
        $trop = (int) $q->fetchColumn() >= 5;
        if (!$trop) {
            $pdo->prepare('INSERT INTO messages (nom, email, organisation, objet, message, origine) VALUES (?, ?, ?, ?, ?, ?)')->execute([...array_values($m), $origine]);
            $id = (int) $pdo->lastInsertId();
            $garde = true;
        }
    } catch (Throwable $e) {
        error_log('Contact, base de données : ' . $e->getMessage());
    }
    if (!$trop) $garde = file_put_contents("$dossier/messages.txt", '===== ' . gmdate('d/m/Y H:i') . " (heure d'Abidjan) =====\n$texte\n", FILE_APPEND | LOCK_EX) !== false || $garde;
} catch (Throwable $e) {
    error_log('Contact, dossier : ' . $e->getMessage());
}
if ($trop) repondre(429, ['ok' => false, 'erreur' => 'Vous avez déjà envoyé plusieurs messages. Réessayez dans une heure.']);

// 2. E-mail.
$envoye = false;
try {
    envoyer_email($cfg, "Site : {$m['objet']}", $texte, $m['email'], $m['nom']);
    $envoye = true;
    if ($id) $pdo->prepare('UPDATE messages SET email_envoye = 1 WHERE id = ?')->execute([$id]);
} catch (Throwable $e) {
    error_log('Contact, e-mail : ' . $e->getMessage());
}

// Le visiteur ne voit une erreur que si le message n'est ni enregistré ni envoyé.
if (!$garde && !$envoye) repondre(500, ['ok' => false, 'erreur' => 'Votre message n’a pas pu être envoyé. Écrivez-moi par e-mail ou appelez-moi.']);
repondre(200, ['ok' => true]);
