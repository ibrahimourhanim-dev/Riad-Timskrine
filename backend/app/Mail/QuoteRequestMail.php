<?php

namespace App\Mail;

use App\Models\QuoteRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class QuoteRequestMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public QuoteRequest $quote) {}

    public function envelope(): Envelope
    {
        $nights = $this->quote->nights_count;
        $total = number_format($this->quote->total_price, 2, ',', ' ');

        return new Envelope(
            subject: '🏨 Nouveau devis (' . $nights . ' ' . ($nights > 1 ? 'nuits' : 'nuit') . ' · ' . $total . ' €) – ' . $this->quote->guest_name . ' | Riad Timskrine',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.quote-request',
        );
    }
}
