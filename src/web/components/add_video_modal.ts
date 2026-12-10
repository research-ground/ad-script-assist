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

import {LitElement, html, css} from 'lit';
import {customElement, state, query} from 'lit/decorators.js';
import {appState} from '../../core/app_state';
import {AppController} from '../controller/app_controller';


@customElement('add-video-modal')
export class AddVideoModal extends LitElement {
  @query('dialog') dialog!: HTMLDialogElement;

  @state() private isDragging = false;
  @state() private error = '';
  @state() private isLoading = false;
  @state() private isOpen = false;
  @state() private youtubeUrl = '';

  private readonly controller = AppController.getInstance();
  private unsubscribes: Array<() => void> = [];

  override connectedCallback() {
    super.connectedCallback();
    this.unsubscribes.push(
      appState.subscribe('isAddVideoModalOpen', (open) => {
        this.isOpen = !!open;
      })
    );
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    for (const unsub of this.unsubscribes) {
      unsub();
    }
    this.unsubscribes = [];
  }

  private previouslyFocusedElement: HTMLElement | null = null;

  private getDeepActiveElement(): HTMLElement | null {
    let current: Element | null = document.activeElement;
    while (current?.shadowRoot?.activeElement) {
      current = current.shadowRoot.activeElement;
    }
    return current instanceof HTMLElement ? current : null;
  }

  override updated(changedProperties: Map<string, any>) {
    if (changedProperties.has('isOpen')) {
      if (this.isOpen) {
        this.youtubeUrl = '';
        this.error = '';
        this.previouslyFocusedElement = this.getDeepActiveElement();
        this.dialog?.showModal();
      } else {
        if (this.dialog?.open) {
          this.dialog.close();
        }
        this.previouslyFocusedElement?.focus();
        this.previouslyFocusedElement = null;
      }
    }
  }

  static styles = css`
    dialog {
      padding: 0;
      border: none;
      border-radius: 8px;
      box-shadow:
        0 4px 6px -1px rgba(0, 0, 0, 0.1),
        0 2px 4px -1px rgba(0, 0, 0, 0.06);
      max-width: 90vw;
      width: 450px;
      background: transparent;
    }
    dialog::backdrop {
      background: rgba(0, 0, 0, 0.5);
    }
    .modal {
      background: var(--secondary-bg, #ffffff);
      color: var(--primary-text, #202124);
      display: flex;
      flex-direction: column;
      font-family: 'Inter', sans-serif;
    }
    .header {
      padding: 20px 24px 16px;
      border-bottom: 1px solid #dadce0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .header h2 {
      margin: 0;
      font-size: 22px;
      font-weight: 500;
    }
    .modal-intro {
      margin: 0 0 16px 0;
      font-size: 14px;
      color: #5f6368;
      line-height: 1.4;
    }
    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #5f6368;
      padding: 4px 8px;
      border-radius: 4px;
      line-height: 1;
    }
    .close-btn:hover {
      color: #202124;
      background: #f1f3f4;
    }
    .close-btn:focus-visible,
    button.primary:focus-visible,
    input[type="text"]:focus-visible {
      outline: 2px solid #1a73e8;
      outline-offset: 2px;
    }
    .content {
      padding: 20px 24px 24px;
    }
    .drop-zone {
      border: 2px dashed #dadce0;
      border-radius: 8px;
      padding: 24px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      background: #f8f9fa;
      color: #5f6368;
      font-size: 14px;
      line-height: 1.5;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .field-label {
      display: block;
      font-size: 13px;
      font-weight: 500;
      color: #202124;
      margin-bottom: 6px;
    }
    .drop-zone:hover {
      background: #f1f3f4;
      border-color: #bdc1c6;
    }
    .drop-zone.dragging {
      border-color: #1a73e8;
      background: #e8f0fe;
      color: #1a73e8;
    }
    .youtube-input-container {
      display: flex;
      gap: 12px;
    }
    input[type="text"] {
      flex: 1;
      padding: 10px 12px;
      border: 1px solid #dadce0;
      border-radius: 4px;
      font-size: 14px;
      background: white;
      color: #202124;
      box-sizing: border-box;
    }
    input[type="text"]::placeholder {
      color: #5f6368;
    }
    input[type="text"]:focus {
      outline: none;
      border-color: #1a73e8;
    }
    button.primary {
      padding: 8px 16px;
      background: #1a73e8;
      color: white;
      border: 1px solid #1a73e8;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
      font-size: 14px;
    }
    button.primary:hover {
      background: #1765cc;
      box-shadow: 0 1px 2px rgba(60, 64, 67, 0.3);
    }
    button.primary:disabled {
      background: #f1f3f4;
      border-color: #f1f3f4;
      color: #3c4043;
      cursor: not-allowed;
      opacity: 0.5;
      box-shadow: none;
    }
    .error { color: #d93025; margin-top: 16px; font-size: 14px; }
    .loading { color: #1a73e8; margin-top: 16px; font-size: 14px; }
    .divider {
      text-align: center;
      color: #5f6368;
      font-size: 14px;
      margin: 24px 0;
      position: relative;
    }
    .divider::before, .divider::after {
      content: "";
      position: absolute;
      top: 50%;
      width: 40%;
      border-top: 1px solid #dadce0;
    }
    .divider::before { left: 0; }
    .divider::after { right: 0; }
  `;

  private close() {
    this.controller.closeAddVideo();
  }

  private handleDialogCancel(e: Event) {
    e.preventDefault();
    this.close();
  }

  private handleDragOver(e: DragEvent) {
    e.preventDefault();
    this.isDragging = true;
  }

  private handleDragLeave() {
    this.isDragging = false;
  }

  private handleDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      this.processFile(e.dataTransfer.files[0]);
    }
  }

  private handleFileInput(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files && input.files.length > 0 ? input.files[0] : null;
    input.value = '';
    if (file) {
      void this.processFile(file);
    }
  }

  private isSupportedVideoFile(file: File): boolean {
    if (file.type && file.type.startsWith('video/')) {
      return true;
    }
    return /\.(mp4|mov|m4v|webm|mkv|avi|ogv|ogg|3gp|m2ts|ts|flv|wmv)$/i.test(
      file.name,
    );
  }

  private async processFile(file: File) {
    this.error = '';

    if (!this.isSupportedVideoFile(file)) {
      this.error = 'Please upload a valid video file.';
      return;
    }
    if (file.size > 1536 * 1024 * 1024) {
      this.error = 'File size must be under 1.5GB.';
      return;
    }

    this.isLoading = true;
    try {
      const duration = await this.getVideoDuration(file);
      if (Number.isFinite(duration) && duration > 600) {
        this.error = 'Video must be under 10 minutes.';
        return;
      }

      // Valid!
      const videoId = 'local_' + file.name;
      appState.set('videoType', 'local');
      appState.set('videoSource', file.name);
      appState.set(
        'videoDuration',
        Number.isFinite(duration) && duration > 0 ? duration : 0,
      );
      appState.set('localVideoFile', file);
      appState.set('currentVideoId', videoId);
      this.close();
    } catch (err) {
      this.error = 'Could not read video file.';
    } finally {
      this.isLoading = false;
    }
  }

  private getVideoDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const objectUrl = URL.createObjectURL(file);

      const cleanup = () => {
        video.onloadedmetadata = null;
        video.onerror = null;
        video.removeAttribute('src');
        video.load();
        URL.revokeObjectURL(objectUrl);
      };

      video.onloadedmetadata = () => {
        const dur = video.duration;
        cleanup();
        resolve(dur);
      };

      video.onerror = (e) => {
        cleanup();
        reject(e);
      };

      video.src = objectUrl;
    });
  }

  private handleYouTubeInput(e: Event) {
    const input = e.target as HTMLInputElement;
    this.youtubeUrl = input.value;
  }

  private handleYouTubeKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      this.submitYouTube();
    }
  }

  private submitYouTube() {
    if (this.youtubeUrl) {
      this.processYouTubeUrl(this.youtubeUrl);
    }
  }

  private async processYouTubeUrl(url: string) {
    this.error = '';
    const videoId = this.extractYouTubeId(url);
    if (!videoId) {
      this.error = 'Invalid YouTube URL.';
      return;
    }

    this.isLoading = true;
    try {
      const duration = await this.getYouTubeDuration(videoId);
      if (duration > 600) {
        this.error = 'YouTube video must be under 10 minutes.';
        return;
      }
      
      // Valid!
      appState.set('localVideoFile', undefined);
      appState.set('currentVideoId', videoId);
      appState.set('videoType', 'youtube');
      appState.set('videoSource', url);
      this.close();
    } catch (err) {
      this.error = 'YouTube video is inaccessible or invalid.';
    } finally {
      this.isLoading = false;
    }
  }

  private extractYouTubeId(url: string): string | null {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  private getYouTubeDuration(videoId: string): Promise<number> {
    return new Promise((resolve, reject) => {
      // Create a hidden div for the player
      const div = document.createElement('div');
      div.style.display = 'none';
      document.body.appendChild(div);

      const timeout = setTimeout(() => {
        reject(new Error('Timeout'));
        cleanup();
      }, 10000);

      let player: any;
      const cleanup = () => {
        clearTimeout(timeout);
        if (player && typeof player.destroy === 'function') player.destroy();
        div.remove();
      };

      // Ensure YT API is loaded
      if (!(window as any).YT || !(window as any).YT.Player) {
        reject(new Error('YT API not loaded'));
        cleanup();
        return;
      }

      player = new (window as any).YT.Player(div, {
        videoId: videoId,
        playerVars: {
          origin: window.location.origin,
        },
        events: {
          'onReady': (event: any) => {
            const dur = player.getDuration();
            resolve(dur);
            cleanup();
          },
          'onError': () => {
            reject(new Error('Video unavailable'));
            cleanup();
          }
        }
      });
    });
  }

  private handleBackdropClick(e: MouseEvent) {
    if (e.target === e.currentTarget) {
      this.close();
    }
  }

  render() {
    return html`
      <dialog
        aria-labelledby="add-video-title"
        aria-describedby="add-video-intro"
        @cancel=${this.handleDialogCancel}
        @click=${this.handleBackdropClick}>
        <div class="modal">
          <div class="header">
            <h2 id="add-video-title">Add Video</h2>
            <button type="button" class="close-btn" aria-label="Close" title="Close" @click=${this.close}><span aria-hidden="true">&times;</span></button>
          </div>
          
          <div class="content">
            <p class="modal-intro" id="add-video-intro">
              Upload a local video file from your computer or import a YouTube video by URL.
            </p>
            <div class="drop-zone ${this.isDragging ? 'dragging' : ''}"
                 @dragover=${this.handleDragOver}
                 @dragleave=${this.handleDragLeave}
                 @drop=${this.handleDrop}
                 @click=${(e: MouseEvent) => {
                   const tag = (e.target as HTMLElement).tagName;
                   if (tag !== 'BUTTON' && tag !== 'INPUT') {
                     this.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                   }
                 }}>
              <button
                type="button"
                class="primary browse-btn"
                @click=${(e: MouseEvent) => {
                  e.stopPropagation();
                  this.shadowRoot?.querySelector<HTMLInputElement>('input[type="file"]')?.click();
                }}>
                Browse Local Files...
              </button>
              <span>or drag &amp; drop a local video (Max 1.5GB, 10 min)</span>
              <input type="file" accept="video/*,.mp4,.mov,.m4v,.webm,.mkv,.avi,.ogv" style="display:none" aria-label="Upload local video file" @click=${(e: MouseEvent) => e.stopPropagation()} @change=${this.handleFileInput}>
            </div>
            
            <div class="divider" role="separator" aria-label="or">OR</div>
            
            <label class="field-label" for="youtube-url-input">YouTube Video URL</label>
            <div class="youtube-input-container">
              <input id="youtube-url-input"
                     type="text" 
                     placeholder="https://www.youtube.com/watch?v=..." 
                     aria-invalid=${this.error ? 'true' : 'false'}
                     aria-describedby=${this.error ? 'add-video-error' : ''}
                     .value=${this.youtubeUrl}
                     @input=${this.handleYouTubeInput}
                     @keydown=${this.handleYouTubeKeyDown}>
              <button type="button"
                      class="primary" 
                      id="add-youtube-btn"
                      ?disabled=${!this.youtubeUrl || this.isLoading} 
                      @click=${this.submitYouTube}>
                Add
              </button>
            </div>
            
            ${this.isLoading ? html`<div class="loading" role="status" aria-live="polite">Validating video...</div>` : ''}
            ${this.error ? html`<div id="add-video-error" class="error" role="alert">${this.error}</div>` : ''}
          </div>
        </div>
      </dialog>
    `;
  }
}
