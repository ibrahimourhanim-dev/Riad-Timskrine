<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Nouveau Devis – Riad Timskrine</title>
</head>
<body style="margin:0;padding:0;background:#f4f0eb;font-family:'Georgia',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f0eb;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.1);max-width:600px;width:100%;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#5c4a1e,#8b6914);padding:36px 40px;text-align:center;">
              <h1 style="margin:0;color:#f5e6c8;font-size:28px;letter-spacing:2px;font-family:'Georgia',serif;">🏨 Riad Timskrine</h1>
              <p style="margin:8px 0 0;color:#d4a843;font-size:13px;letter-spacing:3px;text-transform:uppercase;">Vallée de l'Ourika · Marrakech</p>
            </td>
          </tr>
          <!-- Alert badge -->
          <tr>
            <td style="padding:28px 40px 0;text-align:center;">
              <span style="background:#fff4e0;color:#8b6914;border:1.5px solid #d4a843;border-radius:50px;padding:8px 22px;font-size:13px;font-weight:bold;letter-spacing:1px;">✉️ NOUVELLE DEMANDE DE DEVIS</span>
            </td>
          </tr>
          <!-- Content -->
          <tr>
            <td style="padding:28px 40px 0;">
              <p style="margin:0 0 20px;color:#3d2e10;font-size:16px;line-height:1.6;">
                Bonjour, un nouveau devis vient d'être soumis via le site web de Riad Timskrine.
              </p>
              <!-- Info box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#faf7f2;border:1.5px solid #e8dcc8;border-radius:12px;overflow:hidden;">
                <tr><td style="padding:20px 24px;">
                  <table width="100%" cellpadding="0" cellspacing="8">
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;width:40%;padding:6px 0;border-bottom:1px solid #e8dcc8;">Client</td>
                      <td style="color:#2d1f08;font-size:15px;font-weight:bold;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ $quote->guest_name }}</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Email</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;"><a href="mailto:{{ $quote->guest_email }}" style="color:#5c4a1e;text-decoration:underline;">{{ $quote->guest_email }}</a></td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Téléphone</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ $quote->guest_phone ?: 'Non renseigné' }}</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Chambre souhaitée</td>
                      <td style="color:#2d1f08;font-size:14px;font-weight:bold;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ $quote->room_name }}</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Date d'arrivée</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ \Carbon\Carbon::parse($quote->check_in)->format('d/m/Y') }}</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Date de départ</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ \Carbon\Carbon::parse($quote->check_out)->format('d/m/Y') }}</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Nombre de nuits</td>
                      <td style="color:#2d1f08;font-size:15px;font-weight:bold;padding:6px 0;border-bottom:1px solid #e8dcc8;">
                        {{ $quote->nights_count }} nuit{{ $quote->nights_count > 1 ? 's' : '' }}
                      </td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Voyageurs</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ $quote->guests_count }} personne(s)</td>
                    </tr>
                    <tr>
                      <td style="color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;padding:6px 0;border-bottom:1px solid #e8dcc8;">Tarif unitaire</td>
                      <td style="color:#2d1f08;font-size:14px;padding:6px 0;border-bottom:1px solid #e8dcc8;">{{ number_format($quote->price_per_night, 2, ',', ' ') }} € / nuit</td>
                    </tr>
                    @if($quote->message)
                    <tr>
                      <td colspan="2" style="padding-top:14px;border-top:1px solid #e8dcc8;">
                        <p style="margin:0 0 6px;color:#8b6914;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Message / Demandes spéciales</p>
                        <p style="margin:0;color:#2d1f08;font-size:14px;line-height:1.6;font-style:italic;">"{{ $quote->message }}"</p>
                      </td>
                    </tr>
                    @endif
                  </table>
                </td></tr>
              </table>

              <!-- Total price highlight box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;background:linear-gradient(135deg,#fcf8f0,#faeed7);border:2px solid #d4a843;border-radius:12px;overflow:hidden;">
                <tr>
                  <td style="padding:16px 24px;text-align:left;width:55%;">
                    <p style="margin:0;color:#8b6914;font-size:12px;text-transform:uppercase;letter-spacing:1px;font-weight:bold;">Prix Total Estimé</p>
                    <p style="margin:3px 0 0;color:#6b5a3a;font-size:12px;">{{ $quote->nights_count }} nuit{{ $quote->nights_count > 1 ? 's' : '' }} × {{ number_format($quote->price_per_night, 2, ',', ' ') }} €</p>
                  </td>
                  <td style="padding:16px 24px;text-align:right;">
                    <p style="margin:0;color:#5c4a1e;font-size:24px;font-weight:bold;font-family:'Georgia',serif;">
                      {{ number_format($quote->total_price, 2, ',', ' ') }} €
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- CTA -->
          <tr>
            <td style="padding:28px 40px 36px;text-align:center;">
              <p style="margin:0 0 16px;color:#6b5a3a;font-size:14px;">Connectez-vous à votre tableau de bord pour répondre à ce devis :</p>
              <a href="http://localhost:3000/login?secret=ibrahim123" style="display:inline-block;background:linear-gradient(135deg,#5c4a1e,#8b6914);color:#f5e6c8;text-decoration:none;padding:14px 32px;border-radius:50px;font-size:14px;font-weight:bold;letter-spacing:1px;">
                Ouvrir le Dashboard →
              </a>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#f9f5ee;border-top:1px solid #e8dcc8;padding:20px 40px;text-align:center;">
              <p style="margin:0;color:#a0886a;font-size:12px;">Riad Timskrine · Route de l'Ourika · Vallée de l'Ourika, Marrakech</p>
              <p style="margin:4px 0 0;color:#c0a070;font-size:11px;">contact@riad-timskrine.com · +212 5 24 00 00 00</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
