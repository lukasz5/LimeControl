import express, { type Express, type Request, type Response } from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { RateLimiter } from './rateLimit.ts';

const day = 86_400_000;
const retention = 180 * day;
const endpoint = '/api/campaigns/pilot';
type Language = 'pl' | 'en' | 'de';
type Application = { organisationType: string; organisation: string; email: string; description: string; lang: Language };

export class PilotRegister {
  private readonly db: DatabaseSync;
  constructor(dataDir: string, private readonly now = Date.now) {
    const folder = path.join(dataDir, 'campaigns-pilot');
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    const file = path.join(folder, 'applications.sqlite');
    closeSync(openSync(file, 'a', 0o600));
    this.db = new DatabaseSync(file);
    this.db.exec(`
      PRAGMA busy_timeout=3000;
      PRAGMA synchronous=FULL;
      PRAGMA secure_delete=ON;
      CREATE TABLE IF NOT EXISTS applications (
        reference TEXT PRIMARY KEY, created_at INTEGER NOT NULL, organisation_type TEXT NOT NULL,
        organisation TEXT NOT NULL, email TEXT NOT NULL, description TEXT NOT NULL, language TEXT NOT NULL,
        fingerprint TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS applications_created ON applications(created_at);
      CREATE INDEX IF NOT EXISTS applications_repeat ON applications(fingerprint, created_at);
    `);
    this.purge();
  }

  purge(): void {
    this.db.prepare('DELETE FROM applications WHERE created_at <= ?').run(this.now() - retention);
  }

  save(application: Application): string {
    const { organisationType, organisation, email, description, lang } = application;
    const fingerprint = createHash('sha256').update(JSON.stringify([organisationType, organisation, email, description])).digest('hex');
    const now = this.now();
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const repeat = this.db.prepare('SELECT reference FROM applications WHERE fingerprint = ? AND created_at > ? LIMIT 1')
        .get(fingerprint, now - day);
      const reference = repeat ? String(repeat.reference) : randomUUID();
      if (!repeat) {
        this.db.prepare(`INSERT INTO applications
          (reference, created_at, organisation_type, organisation, email, description, language, fingerprint)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(reference, now, organisationType, organisation, email, description, lang, fingerprint);
      }
      this.db.exec('COMMIT');
      return reference;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  close(): void {
    this.db.close();
  }
}

const messages = {
  pl: {
    success: 'Zgłoszenie do pilotażu zostało zapisane',
    received: 'Zespół LimeControl może teraz odpowiedzieć na podany adres e-mail.',
    reference: 'Numer zgłoszenia', back: 'Wróć do strony pilotażu',
    invalid: 'Sprawdź typ i nazwę organizacji (2–160 znaków), adres e-mail oraz opis kampanii (10–2000 znaków).',
    rate: 'Wysłano zbyt wiele prób. Spróbuj ponownie za 15 minut.',
    failed: 'Nie udało się zapisać zgłoszenia. Spróbuj ponownie później.',
    form: 'Otwórz formularz na stronie pilotażu i wyślij go ponownie.',
  },
  en: {
    success: 'Your pilot application has been saved',
    received: 'The LimeControl team can now reply to the email address you provided.',
    reference: 'Application reference', back: 'Return to the pilot page',
    invalid: 'Check the organisation type and name (2–160 characters), email address and campaign description (10–2000 characters).',
    rate: 'Too many attempts. Please try again in 15 minutes.',
    failed: 'We could not save your application. Please try again later.',
    form: 'Open the application form on the pilot page and submit it again.',
  },
  de: {
    success: 'Ihre Anmeldung zum Pilotprojekt wurde gespeichert',
    received: 'Das LimeControl-Team kann Ihnen jetzt an die angegebene E-Mail-Adresse antworten.',
    reference: 'Anmeldenummer', back: 'Zurück zur Seite des Pilotprojekts',
    invalid: 'Prüfen Sie Art und Name der Organisation (2–160 Zeichen), die E-Mail-Adresse und die Kampagnenbeschreibung (10–2000 Zeichen).',
    rate: 'Zu viele Versuche. Bitte versuchen Sie es in 15 Minuten erneut.',
    failed: 'Ihre Anmeldung konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.',
    form: 'Öffnen Sie das Formular auf der Seite des Pilotprojekts und senden Sie es erneut.',
  },
};

function language(req: Request): Language {
  const posted = req.body?.lang;
  if (posted === 'pl' || posted === 'en' || posted === 'de') return posted;
  const accepted = req.acceptsLanguages('pl', 'en', 'de');
  return accepted === 'en' || accepted === 'de' ? accepted : 'pl';
}

function respond(req: Request, res: Response, status: number, reason: 'success' | 'invalid' | 'rate' | 'failed' | 'form', reference?: string): void {
  const lang = language(req);
  const copy = messages[lang];
  const message = copy[reason];
  res.status(status).set('Cache-Control', 'no-store').set('X-Robots-Tag', 'noindex, nofollow').set('Content-Language', lang);
  if (req.accepts(['html', 'json']) === 'json') {
    res.json(reference ? { ok: true, reference } : { ok: false, error: message });
    return;
  }
  // Only translated constants and the server-generated UUID reach this document.
  const detail = reference ? `<p>${copy.received}</p><p>${copy.reference}: <strong>${reference}</strong></p>` : '';
  const href = lang === 'pl' ? '/campaigns/#pilot' : `/${lang}/campaigns/#pilot`;
  res.type('html').send(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${message} | LimeControl Campaigns</title><link rel="stylesheet" href="/assets/style.css"></head><body><main><section aria-labelledby="pilot-status"><div class="container"><div class="section-head"><p>LimeControl Campaigns</p><h1 id="pilot-status">${message}</h1>${detail}</div><p><a class="btn btn-primary" href="${href}">${copy.back}</a></p></div></section></main></body></html>`);
}

function readApplication(body: Record<string, unknown>): Application | null {
  const value = (key: string) => typeof body[key] === 'string' ? (body[key] as string).trim() : '';
  const organisationType = value('organisationType');
  const organisation = value('organisation');
  const email = value('email');
  const description = value('description').replace(/\r\n?/g, '\n');
  const lang = body.lang;
  if ((organisationType !== 'gmina' && organisationType !== 'ngo') ||
      (lang !== 'pl' && lang !== 'en' && lang !== 'de') ||
      organisation.length < 2 || organisation.length > 160 || /[\x00-\x1f\x7f]/.test(organisation) ||
      email.length > 254 || !/^[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+$/u.test(email) ||
      description.length < 10 || description.length > 2000 || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(description) ||
      (body.website !== undefined && body.website !== '')) return null;
  return { organisationType, organisation, email, description, lang };
}

export function mountCampaignPilot(app: Express, register: PilotRegister, siteOrigin = 'https://limecontrol.eu'): void {
  const limiter = new RateLimiter(12, 15 * 60_000);
  const parse = express.urlencoded({ extended: false, limit: '32kb', parameterLimit: 8, inflate: false });
  const siteHost = new URL(siteOrigin).host;
  app.all(endpoint, (req, res, next) => {
    if (req.get('host') !== siteHost || (req.get('origin') && req.get('origin') !== siteOrigin) || req.get('sec-fetch-site') === 'cross-site') {
      respond(req, res, 403, 'form');
      return;
    }
    if (req.method !== 'POST') {
      res.set('Allow', 'POST');
      respond(req, res, 405, 'form');
      return;
    }
    if (!req.is('application/x-www-form-urlencoded')) {
      respond(req, res, 415, 'form');
      return;
    }
    const address = req.ip || req.socket.remoteAddress || 'unknown';
    if (!limiter.take(address)) {
      res.set('Retry-After', String(limiter.retryAfterSeconds(address)));
      respond(req, res, 429, 'rate');
      return;
    }
    next();
  });
  app.post(endpoint, (req, res) => {
    parse(req, res, (err?: {status?: number}) => {
      if (err) {
        respond(req, res, err.status === 413 ? 413 : 400, 'form');
        return;
      }
      const application = readApplication(req.body || {});
      if (!application) {
        respond(req, res, 422, 'invalid');
        return;
      }
      try {
        const reference = register.save(application);
        respond(req, res, 201, 'success', reference);
      } catch {
        console.error('Could not save a Campaigns pilot application.');
        respond(req, res, 503, 'failed');
      }
    });
  });
}
