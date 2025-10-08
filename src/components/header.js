import { CatedralComponent } from "../core/core.js";

export default class CatedralHeader extends CatedralComponent {
  static get observedAttributes() {
    return ["title"];
  }

  constructor() {
    super();
    this.menuOpen = false;
    this.toggleMenu = this.toggleMenu.bind(this);
    this.handleOutsideClick = this.handleOutsideClick.bind(this);
    console.log("[CatedralHeader] constructor");
  }

  connectedCallback() {
    console.log("[CatedralHeader] connectedCallback (antes do super)");
    super.connectedCallback();
    console.log("[CatedralHeader] connectedCallback (depois do super)");
    document.addEventListener("click", this.handleOutsideClick);
  }

  disconnectedCallback() {
    console.log("[CatedralHeader] disconnectedCallback");
    // Não precisa remover do botão aqui, pois ele é recriado a cada render
    document.removeEventListener("click", this.handleOutsideClick);
  }

  toggleMenu(e) {
    console.log("[CatedralHeader] toggleMenu", { menuOpen: this.menuOpen });
    if (e) e.stopPropagation();
    this.menuOpen = !this.menuOpen;
    this.render();
  }

  handleOutsideClick(e) {
    const path = e.composedPath ? e.composedPath() : [];
    const isInside = path.includes(this);
    // Também verifica se clicou no botão ou no dropdown
    const btn = this.shadowRoot?.querySelector('.menu-btn');
    const dropdown = this.shadowRoot?.querySelector('.dropdown');
    const clickedBtn = btn && path.includes(btn);
    const clickedDropdown = dropdown && path.includes(dropdown);

    console.log("[CatedralHeader] handleOutsideClick", {
      target: e.target,
      menuOpen: this.menuOpen,
      isInside,
      clickedBtn,
      clickedDropdown
    });

    // Só fecha se não clicou no header, nem no botão, nem no dropdown
    if (!isInside && !clickedBtn && !clickedDropdown && this.menuOpen) {
      this.menuOpen = false;
      this.render();
    }
  }

  async afterRender() {
    // Sempre adiciona o event listener ao botão após renderização
    const btn = this.shadowRoot && this.shadowRoot.querySelector('.menu-btn');
    if (btn) {
      btn.removeEventListener('click', this.toggleMenu); // evita múltiplos listeners
      btn.addEventListener('click', this.toggleMenu);
    }
    // Loga o conteúdo real do slot após renderização
    const slot = this.shadowRoot && this.shadowRoot.querySelector('slot');
    if (slot) {
      const nodes = slot.assignedNodes({flatten: true});
      console.log("[CatedralHeader] afterRender slot nodes:", nodes);
    } else {
      console.log("[CatedralHeader] afterRender: slot not found");
    }
  }

  render() {
    console.log("[CatedralHeader] render()");
    super.render && super.render();
  }

  template() {
    console.log("[CatedralHeader] template render", { menuOpen: this.menuOpen, title: this.getAttribute("title") });
    const title = this.getAttribute("title") || "Título";
    const menuOpen = this.menuOpen;
    return `
      <style>
        .container-header {
          position: sticky;
          top: 1rem;
          z-index: 100;
          display: flex;
          justify-content: center;
          align-items: center;
          max-width: 300px;
          margin: 0 auto;
        }
        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #eee;
          padding: 0.5rem 1.5rem;
          border-radius: 2rem;
          font-family: inherit;
          position: relative;
          margin: 1rem;
          position: sticky;
          top: 1rem;
          z-index: 100;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .header-title {
          font-size: 1.5rem;
          font-weight: 500;
          text-align: center;
        }
        .menu-btn {
          background: none;
          border: none;
          font-size: 2rem;
          cursor: pointer;
          margin-right: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .profile-btn {
          background: none;
          border: none;
          font-size: 2rem;
          cursor: pointer;
          margin-left: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          z-index: 10;
          min-width: 220px;
          background: #eee;
          border-radius: 1rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          margin-top: 0.5rem;
          padding: 0.5rem 0;
          display: ${this.menuOpen ? "block" : "none"};
        }
        .dropdown slot {
          display: block;
        }
      </style>
      <div class="container-header">
        <div class="header">
          <button
            class="menu-btn"
            aria-label="${menuOpen ? "Fechar menu" : "Abrir menu"}"
            aria-haspopup="true"
            aria-expanded="${menuOpen ? "true" : "false"}"
            aria-controls="catedral-header-dropdown"
            type="button"
          >
            ${menuOpen
              ? `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><line x1="18" y1="6" x2="6" y2="18" stroke="#333" stroke-width="2"/><line x1="6" y1="6" x2="18" y2="18" stroke="#333" stroke-width="2"/></svg>`
              : `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect y="4" width="24" height="2" rx="1" fill="#333"/><rect y="11" width="24" height="2" rx="1" fill="#333"/><rect y="18" width="24" height="2" rx="1" fill="#333"/></svg>`
            }
          </button>
          <span class="header-title">${title}</span>
          <button class="profile-btn" aria-label="Perfil">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 20c0-4 8-6 8-6s8 2 8 6"/>
            </svg>
          </button>
        </div>
        <div class="dropdown" id="catedral-header-dropdown">
          <slot>Menu padrão (slot vazio)</slot>
        </div>
      </div>
    `;
  }
}

customElements.define("catedral-header", CatedralHeader);