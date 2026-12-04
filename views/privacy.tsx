import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { DONATION_URL } from '@/lib/site'

export function PrivacyView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t('The Swiss Knife Project')}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t('Privacy')}
      </h1>
      <div className="mt-8 space-y-9 text-[15px] leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Local-first by default')}</h2>
          <p className="mt-2">
            {t('Swiss Knife processes files and text locally in your browser whenever it is technically possible. Local tools do not send their input to Swiss Knife servers.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('AI tools')}</h2>
          <p className="mt-2">
            {t("The Background Remover and the Audio & Video Transcriber run their AI on your device. Your photos, recordings and results are not uploaded. The first time you use one, your browser downloads its AI model from Hugging Face, a separate service with its own privacy policy. Like any website, Hugging Face can see your IP address, browser details and which model you download, but not your files. The download can start as soon as you choose a file, so there is less waiting later. If your browser says you are on mobile data or have data saver on, it waits until you press the tool's button. Not all browsers share this. The code that runs the models comes from this site. Your browser may keep the models for next time. Clearing this site's data removes them.")}
          </p>
          <p className="mt-2">
            {t('The AI Photo Upscaler also runs on your device, but its AI model comes from this site, so it contacts no other service. Your photos and results are not uploaded.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('File Sharing')}</h2>
          <p className="mt-2">
            {t("When you upload a file, your browser encrypts it and its name first, with a key that is only in the link. The encrypted file is stored in Vercel Blob, a storage service run by Vercel, and deleted after 7 days. You can delete it sooner on the device you uploaded it from. Neither we nor Vercel can open the file or see its name. We can see its size, when it was uploaded, and how many times it was downloaded and reported.")}
          </p>
          <p className="mt-2">
            {t('Anyone with the whole link can download the file until it is deleted. Reports are counted with the reason chosen, without saving who sent them. Files with several reports are blocked until we delete or unblock them, and we get an email about it. Like any website, Vercel receives the IP addresses of people who upload and download files.')}
          </p>
          <p className="mt-2">
            {t('If you choose to scan a downloaded file with VirusTotal, a Google service, your browser sends the decrypted file, up to 4 MB, through our server to VirusTotal. VirusTotal keeps the file and can share it with security companies and its users. This only happens if you tick the box and choose Scan file. Our server doesn’t keep the file.')}
          </p>
          <p className="mt-2">
            {t("With direct sending, your file and its name go straight from your browser to the other person's, over an encrypted connection. They don't go through our server and aren't stored on it. Anyone with the whole link can get the file while the link is open.")}
          </p>
          <p className="mt-2">
            {t("To connect, the two browsers swap details such as their IP addresses through our server. These are encrypted with a key that is only in the link, so our server can't read them. Connection details expire after a minute and are normally deleted within a few minutes. The link is deleted when the sender closes it. If that doesn't work, it expires after an hour, and any of its data still in our database is deleted the next time someone makes a link. To prevent misuse, our server briefly keeps IP addresses in its memory and counts how many links are made.")}
          </p>
          <p className="mt-2">
            {t("Both browsers also contact Cloudflare's STUN service, which tells them their public IP address. Cloudflare can see your IP address, but not your file. It is a separate service with its own privacy policy. The sender and receiver may be able to see each other's IP addresses.")}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('No account required')}</h2>
          <p className="mt-2">
            {t('You do not need to create an account to use Swiss Knife tools. The site may store small preferences in your browser when you choose to use them, such as your language.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Visitor statistics')}</h2>
          <p className="mt-2">
            {t('We use Vercel Web Analytics to see how many people visit and which pages they use. For each page view, Vercel records the time, the page address, the site that sent you here if known, your approximate location, and your device type, operating system and browser. The page address can show which tool you opened. What you enter, your files and their names are not sent to analytics.')}
          </p>
          <p className="mt-2">
            {t('Before a page address is sent to analytics, we remove everything after ? or #. Nothing is sent from the File Sharing page or admin pages, so file links and their keys are not included.')}
          </p>
          <p className="mt-2">
            {t('Vercel says it recognizes visitors with a code made from the request, without third-party cookies, and discards visitor session data after 24 hours. It also says this data is not tied to a person or an IP address. Vercel also hosts this site, so like any web host, it receives your IP address when you visit. If you block analytics, the tools still work.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Feedback')}</h2>
          <p className="mt-2">
            {t('When you use the form on the Email us page, your message, the feedback type, and the email address you give (if any, so we can reply) are sent to the project inbox through Resend, an email delivery service. Swiss Knife does not store them in a database. You can instead email the project address directly from your own email application. Do not include passwords, private files, or sensitive content.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Donations')}</h2>
          <p className="mt-2">
            {DONATION_URL
              ? t('Donations are optional and made on Buy Me a Coffee, a separate service with its own privacy policy. Swiss Knife never receives your card details. Buy Me a Coffee may share other details with the project, such as your name, email address, message and amount. Nothing is loaded from Buy Me a Coffee unless you open its link.')
              : t('Donations are not open yet, so Swiss Knife does not collect any donation information.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Future server tools')}</h2>
          <p className="mt-2">
            {t('If a future tool needs server processing, Swiss Knife will disclose that before input is provided and explain why, the applicable limits, and temporary retention/deletion behavior.')}
          </p>
        </section>
      </div>
    </div>
  )
}
