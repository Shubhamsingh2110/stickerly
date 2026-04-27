function LandingPage({ onStartDesigning }) {
  return (
    <main className="relative overflow-hidden bg-rose-50 text-slate-800">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,108,91,0.18),transparent_35%),radial-gradient(circle_at_80%_20%,rgba(35,110,255,0.12),transparent_35%),radial-gradient(circle_at_50%_100%,rgba(0,170,138,0.11),transparent_35%)]" />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-[0.4]" />

      <div className="relative mx-auto max-w-[1220px] px-6 pb-20 pt-8 lg:px-10">
        <header className="animate-rise flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 text-lg text-white shadow-[0_8px_30px_rgba(255,85,70,0.42)]">
              ✿
            </span>
            <span className="font-heading text-3xl font-bold tracking-tight text-slate-900">Stickerfy</span>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#" className="transition-colors hover:text-slate-900">Features</a>
            <a href="#" className="transition-colors hover:text-slate-900">How it works</a>
            <a href="#" className="transition-colors hover:text-slate-900">Pricing</a>
            <a href="#" className="transition-colors hover:text-slate-900">Inspiration</a>
          </nav>

          <div className="flex items-center gap-3">
            <button className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-white/70 md:inline-flex">
              Log in
            </button>
            <button
              type="button"
              onClick={onStartDesigning}
              className="rounded-xl bg-gradient-to-r from-rose-500 to-orange-400 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_35px_rgba(255,98,77,0.4)] transition-transform hover:-translate-y-0.5"
            >
              Start designing
            </button>
          </div>
        </header>

        <section className="grid items-center gap-12 pb-8 pt-10 lg:grid-cols-[1fr_1.18fr] lg:pt-16">
          <div className="animate-rise space-y-8">
            <div className="inline-flex rounded-full border border-rose-200 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-rose-500">
              A4 Sticker Sheet Builder
            </div>

            <div className="space-y-6">
              <h1 className="font-heading text-5xl leading-[0.98] text-slate-900 sm:text-6xl lg:text-7xl">
                Your ideas.
                <br />
                <span className="text-rose-500 underline decoration-4 underline-offset-[10px]">Stuck</span>
                {' '}to perfection.
              </h1>
              <p className="max-w-xl text-lg leading-8 text-slate-600">
                Start with an empty A4 canvas, add stickers or upload your own artwork, and move into a print-ready checkout flow.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <article className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-[0_12px_26px_rgba(15,23,42,0.08)]">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">Design</p>
                <p className="mt-2 text-sm text-slate-700">Open an empty A4 sheet canvas</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-[0_12px_26px_rgba(15,23,42,0.08)]">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">Upload</p>
                <p className="mt-2 text-sm text-slate-700">Bring in custom images from your device</p>
              </article>
              <article className="rounded-2xl border border-slate-200 bg-white/85 p-4 shadow-[0_12px_26px_rgba(15,23,42,0.08)]">
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">Checkout</p>
                <p className="mt-2 text-sm text-slate-700">Choose quantity and continue to order</p>
              </article>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStartDesigning}
                className="rounded-2xl bg-gradient-to-r from-rose-500 to-orange-400 px-7 py-3 text-base font-semibold text-white shadow-[0_16px_38px_rgba(255,96,72,0.45)] transition-transform hover:-translate-y-0.5"
              >
                Start designing
              </button>
              <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                A4 size enabled
              </span>
            </div>
          </div>

          <div className="animate-rise relative" style={{ animationDelay: '120ms' }}>
            <div className="relative rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_25px_60px_rgba(15,23,42,0.16)] sm:p-6">
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-orange-400 text-white">✿</span>
                  <span className="text-sm font-semibold text-slate-800">Stickerfy Editor</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600">Preview</button>
                  <button className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white">Save</button>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[64px_1fr_220px]">
                <aside className="hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 lg:block">
                  <div className="space-y-4 text-center text-xs font-semibold text-slate-500">
                    <p>⭐</p>
                    <p>T</p>
                    <p>◯</p>
                    <p>↑</p>
                    <p>✎</p>
                  </div>
                </aside>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mx-auto flex aspect-[210/297] w-full max-w-[430px] items-stretch justify-center rounded-xl border border-dashed border-slate-300 bg-white p-4 shadow-inner">
                    <div className="flex h-full w-full items-center justify-center rounded-lg border border-slate-100 bg-[radial-gradient(circle,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[length:12px_12px]">
                      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-3 text-center text-sm font-semibold text-slate-500 shadow-[0_10px_24px_rgba(15,23,42,0.06)]">
                        Empty A4 sheet canvas
                      </div>
                    </div>
                  </div>
                </div>

                <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Sheet size</p>
                  <div className="mt-3 grid grid-cols-1 gap-2">
                    <button className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-2 text-sm font-semibold text-emerald-700">A4</button>
                  </div>

                  <div className="mt-5 space-y-3">
                    <button
                      type="button"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      Upload sticker
                    </button>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Quantity</p>
                      <div className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800">
                        1 sheet
                      </div>
                    </div>

                    <button className="w-full rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700">
                      Checkout
                    </button>
                  </div>

                  <p className="mt-4 text-xs leading-5 text-slate-500">
                    You start from an empty sheet. Drag, place, resize, and then checkout for print.
                  </p>
                </aside>
              </div>
            </div>

            <div className="absolute -bottom-8 -right-2 hidden w-[215px] rotate-[-11deg] rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_18px_36px_rgba(15,23,42,0.2)] md:block">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Preview sheet</p>
              <div className="grid grid-cols-3 gap-2 text-xl">
                {['🌼', '🐸', '❤️', '☕', '⭐', '🍒'].map((sticker) => (
                  <div key={sticker} className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                    {sticker}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="animate-rise rounded-[34px] border border-slate-200 bg-white/80 px-6 py-10 shadow-[0_25px_60px_rgba(15,23,42,0.1)] backdrop-blur sm:px-10">
          <h2 className="text-center font-heading text-4xl font-bold text-slate-900">Simple steps. Beautiful results.</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-base font-bold text-emerald-700">1</span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Open empty A4 sheet</h3>
              <p className="mt-2 text-sm text-slate-600">Every design begins on a clean printable A4 canvas.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-base font-bold text-rose-700">2</span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Drag, drop, and upload</h3>
              <p className="mt-2 text-sm text-slate-600">Place built-in stickers or upload your own artwork in seconds.</p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-base font-bold text-sky-700">3</span>
              <h3 className="mt-4 text-lg font-bold text-slate-900">Checkout</h3>
              <p className="mt-2 text-sm text-slate-600">Choose quantity and continue to order from the editor.</p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LandingPage;