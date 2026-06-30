import './Footer.css'

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>Family Finance Manager &middot; {new Date().getFullYear()}</span>
    </footer>
  )
}
