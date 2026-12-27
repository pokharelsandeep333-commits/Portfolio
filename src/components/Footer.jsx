export default function Footer() {
  return (
    <footer
      className="relative py-10 px-5 sm:px-6 border-t border-white/5"
      style={{
        background: '#181818',
        paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))',
      }}
    >
      <div className="max-w-[1344px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center sm:text-left">
          <span className="font-display font-bold text-white">
            Sandeep<span className="text-accent">.</span>
          </span>
          <span className="text-white/60 text-xs font-body">
            · Hosted on my homelab
          </span>
        </div>

        <a href="#hero">Back to top ↑</a>
        <p className="text-white/60 text-xs font-body">
          © {new Date().getFullYear()} Sandeep Pokharel
        </p>
      </div>
    </footer>
  )
}
