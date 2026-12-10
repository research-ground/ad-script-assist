/*
 Copyright 2026 Google LLC

 Licensed under the Apache License, Version 2.0 (the "License");
 you may not use this file except in compliance with the License.
 You may obtain a copy of the License at

      https://www.apache.org/licenses/LICENSE-2.0

 Unless required by applicable law or agreed to in writing, software
 distributed under the License is distributed on an "AS IS" BASIS,
 WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 See the License for the specific language governing permissions and
 limitations under the License.
 */

import {css, html, LitElement} from 'lit';
import {customElement, query} from 'lit/decorators.js';
import {appState} from '../../core/app_state';
import {AppController} from '../controller/app_controller';

/**
 * Component for displaying About information for AD Script Assist.
 */
@customElement('about-modal')
export class AboutModal extends LitElement {
  @query('dialog') dialog!: HTMLDialogElement;

  private readonly controller = AppController.getInstance();
  private unsubscribes: Array<() => void> = [];

  static override styles = css`
    dialog {
      padding: 0;
      border: none;
      border-radius: 8px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
      max-width: 560px;
      width: 100%;
    }

    dialog::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }

    .container {
      display: flex;
      flex-direction: column;
      background: white;
      font-family: sans-serif;
    }

    .header {
      padding: 24px;
      border-bottom: 1px solid #dadce0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .header h1 {
      margin: 0;
      font-size: 22px;
      font-weight: 400;
    }

    .close-button {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #5f6368;
    }

    .close-button:hover {
      color: #202124;
    }

    .close-button:focus-visible,
    .content-body a:focus-visible {
      outline: 2px solid var(--accent-color, #1a73e8);
      outline-offset: 2px;
      border-radius: 4px;
    }

    .content-body {
      padding: 24px;
      color: #202124;
      line-height: 1.6;
      font-size: 14px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .content-body h2 {
      margin: 16px 0 8px 0;
      font-size: 15px;
      font-weight: 600;
    }

    .content-body p {
      margin: 0 0 12px 0;
    }

    .content-body a {
      color: var(--accent-color, #1a73e8);
      text-decoration: underline;
    }

    .content-body a:hover {
      color: var(--accent-hover, #1557b0);
    }
  `;

  private previouslyFocusedElement: HTMLElement | null = null;

  private getDeepActiveElement(): HTMLElement | null {
    let current: Element | null = document.activeElement;
    while (current?.shadowRoot?.activeElement) {
      current = current.shadowRoot.activeElement;
    }
    return current instanceof HTMLElement ? current : null;
  }

  override connectedCallback() {
    super.connectedCallback();
    this.unsubscribes.push(
      appState.subscribe('isAboutModalOpen', (open) => {
        if (!this.dialog) return;
        if (open) {
          if (!this.dialog.open) {
            this.previouslyFocusedElement = this.getDeepActiveElement();
            this.dialog.showModal();
          }
        } else {
          if (this.dialog.open) {
            this.dialog.close();
          }
          this.previouslyFocusedElement?.focus();
          this.previouslyFocusedElement = null;
        }
      }),
    );
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    for (const unsub of this.unsubscribes) {
      unsub();
    }
    this.unsubscribes = [];
  }

  /** Opens the about modal. */
  open() {
    this.controller.openAbout();
  }

  /** Closes the about modal. */
  close() {
    this.controller.closeAbout();
  }

  private handleDialogCancel(e: Event) {
    e.preventDefault();
    this.close();
  }

  private handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      this.close();
    }
  }

  override render() {
    return html`
      <dialog
        aria-labelledby="about-title"
        aria-describedby="about-description"
        @cancel=${this.handleDialogCancel}
        @click=${this.handleBackdropClick}>
        <div class="container">
          <div class="header">
            <h1 id="about-title">About AD Script Assist</h1>
            <button type="button" class="close-button" @click=${this.close} aria-label="Close modal">
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div class="content-body" id="about-description">
            <p>
              <strong>AD Script Assist</strong> is an open-source, AI-driven interactive tool for
              creating, editing, and synthesizing Audio Description (AD) scripts for videos. It is
              developed by <strong>Google Research</strong> to help video creators and audio
              describers author accessible descriptions more easily.
            </p>
            <h2>Supported by the ATLAS Lab at UNC</h2>
            <p>
              AD Script Assist is supported by the
              <a href="https://atlas.unc.edu/" target="_blank" rel="noopener noreferrer">ATLAS Lab</a>
              (Accessible Technology and Life Augmented Systems Lab) at the
              <a href="https://www.unc.edu/" target="_blank" rel="noopener noreferrer">University of North Carolina at Chapel Hill</a>,
              directed by Prof. Franklin Mingzhe Li. The ATLAS Lab conducts research in
              human-computer interaction, assistive technology, and multimodal AI for accessibility,
              and hosts the public AD Script Assist demo.
            </p>
            <h2>Open Source</h2>
            <p>
              AD Script Assist is licensed under the Apache License 2.0. View the source code,
              report issues, or contribute on GitHub:
              <a
                href="https://github.com/research-ground/ad-script-assist"
                target="_blank"
                rel="noopener noreferrer"
              >github.com/research-ground/ad-script-assist</a>.
            </p>
          </div>
        </div>
      </dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'about-modal': AboutModal;
  }
}
