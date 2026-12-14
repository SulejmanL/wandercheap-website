<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
      <head>
        <title><xsl:value-of select="/rss/channel/title"/> — RSS Feed</title>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg"/>
        <style>
          :root {
            --paper: #FAF7F2;
            --cream: #F3ECE1;
            --sand: #E7DFD1;
            --ink: #1B2428;
            --muted: #58656B;
            --sage: #3E6B5C;
            --sage-deep: #2F5548;
            --ochre: #C4893B;
          }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            background: var(--paper);
            color: var(--ink);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            line-height: 1.65;
            -webkit-font-smoothing: antialiased;
          }
          .wrap {
            max-width: 780px;
            margin: 0 auto;
            padding: 36px 20px 72px;
          }
          .top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            padding-bottom: 24px;
            border-bottom: 1px dashed #D6CAB6;
          }
          .brand {
            display: inline-flex;
            align-items: center;
            gap: 10px;
            text-decoration: none;
            color: var(--ink);
            font-size: 22px;
            letter-spacing: -0.02em;
          }
          .brand strong { font-weight: 800; }
          .brand .cheap { color: var(--sage); font-weight: 400; }
          .back {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 9px 18px;
            border-radius: 999px;
            background: var(--sage);
            color: #fff;
            text-decoration: none;
            font-size: 13px;
            font-weight: 700;
          }
          .back:hover { background: var(--ochre); }
          .banner {
            margin-top: 28px;
            padding: 22px 24px;
            border-radius: 22px;
            background: var(--cream);
            border: 1px solid var(--sand);
          }
          .kicker {
            margin: 0 0 6px;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--ochre);
          }
          h1 {
            margin: 0;
            font-family: Georgia, Cambria, serif;
            font-size: 28px;
            line-height: 1.2;
            color: var(--ink);
          }
          .intro {
            margin: 10px 0 0;
            font-size: 14.5px;
            color: var(--muted);
          }
          .feed-box {
            margin-top: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            flex-wrap: wrap;
            background: #fff;
            border: 1px solid var(--sand);
            border-radius: 14px;
            padding: 10px 14px;
          }
          .feed-url {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 13px;
            color: var(--sage-deep);
            word-break: break-all;
          }
          .section-title {
            margin: 36px 0 16px;
            font-family: Georgia, Cambria, serif;
            font-size: 22px;
            color: var(--ink);
          }
          .list {
            display: grid;
            gap: 14px;
          }
          .card {
            display: block;
            text-decoration: none;
            background: #fff;
            border: 1px solid var(--sand);
            border-radius: 20px;
            padding: 20px 22px;
            transition: transform 0.2s ease, border-color 0.2s ease;
          }
          .card:hover {
            transform: translateY(-2px);
            border-color: var(--sage);
          }
          .card-title {
            margin: 0;
            font-family: Georgia, Cambria, serif;
            font-size: 19px;
            line-height: 1.3;
            color: var(--ink);
          }
          .card:hover .card-title { color: var(--sage); }
          .card-desc {
            margin: 8px 0 0;
            font-size: 14px;
            color: var(--muted);
          }
          .card-meta {
            margin-top: 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 11.5px;
            color: var(--muted);
          }
          .read { color: var(--ochre); font-weight: 700; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <header class="top">
            <a class="brand" href="/">
              <svg viewBox="0 0 64 64" width="36" height="36" fill="none" aria-hidden="true">
                <path d="M7 22 H17 L23 43 L29 26.5 H34.5 L40.5 43 L46.5 22 H56.5 L45.8 52 H36 L32 40.2 L28 52 H18.2 L7 22 Z" fill="#3E6B5C"/>
                <path d="M26 33.5 L31.8 13 L37 29.8 L31.8 27.4 L26 33.5 Z" fill="#C4893B"/>
                <path d="M22.5 41 Q36 33.8 49.5 18" stroke="#C4893B" stroke-width="3.4" stroke-linecap="round"/>
                <path d="M43.5 15.5 L56 10.5 L50.5 22.8 L48 18.2 L43.5 15.5 Z" fill="#C4893B"/>
              </svg>
              <span><strong>Wander</strong><span class="cheap">Cheap</span></span>
            </a>
            <a class="back" href="/">← Back to WanderCheap</a>
          </header>

          <section class="banner">
            <p class="kicker">✦ RSS 2.0 Web Feed</p>
            <h1><xsl:value-of select="/rss/channel/title"/></h1>
            <p class="intro">
              This is an RSS feed — copy the URL below into Feedly, Inoreader, Apple News, or any
              feed reader to get every new budget travel guide automatically (zero algorithms, zero spam).
            </p>
            <div class="feed-box">
              <span class="feed-url">https://wandercheap.com/rss.xml</span>
              <span class="kicker" style="margin:0;color:#3E6B5C;">COPY &amp; PASTE INTO YOUR READER</span>
            </div>
          </section>

          <h2 class="section-title">Latest Field Guides</h2>
          <div class="list">
            <xsl:for-each select="/rss/channel/item">
              <a class="card">
                <xsl:attribute name="href">
                  <xsl:value-of select="link"/>
                </xsl:attribute>
                <h3 class="card-title"><xsl:value-of select="title"/></h3>
                <p class="card-desc"><xsl:value-of select="description"/></p>
                <div class="card-meta">
                  <span><xsl:value-of select="substring(pubDate, 1, 16)"/></span>
                  <span class="read">Read guide →</span>
                </div>
              </a>
            </xsl:for-each>
          </div>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
