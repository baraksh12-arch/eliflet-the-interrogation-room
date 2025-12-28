/**
 * SceneRenderer - Renders the interrogation room scene
 * Handles 6 different scene states with layered sprites and lighting
 */

import { PixelRenderer } from '../rendering/PixelRenderer';
import type { SceneStateType, SceneConfig } from './types';
import type { Color } from '../rendering/types';

export class SceneRenderer {
  private renderer: PixelRenderer;
  private frameTime: number = 0;

  constructor(renderer: PixelRenderer) {
    this.renderer = renderer;
  }

  /**
   * Render the scene based on configuration
   */
  render(config: SceneConfig, deltaTime: number = 0): void {
    this.frameTime += deltaTime;
    const { width, height } = this.renderer.getBufferDimensions();
    const ctx = this.renderer.getContext();

    // Clear with dark background
    this.renderer.clear({ r: 11, g: 15, b: 13 });

    // Determine scene state
    const state = this.determineState(config);

    // Render based on state
    switch (state) {
      case 'NORMAL':
        this.renderNormal(ctx, width, height, config);
        break;
      case 'TENSE':
        this.renderTense(ctx, width, height, config);
        break;
      case 'MAX_FEAR':
        this.renderMaxFear(ctx, width, height, config);
        break;
      case 'EMPTY_CHAIR':
        this.renderEmptyChair(ctx, width, height, config);
        break;
      case 'CONFRONTATION':
        this.renderConfrontation(ctx, width, height, config);
        break;
      case 'SILENCE':
        this.renderSilence(ctx, width, height, config);
        break;
    }

    // Render recorder indicator
    if (config.isRecording) {
      this.drawRecorder(ctx, width, height, state);
    }
  }

  /**
   * Determine scene state from config
   */
  private determineState(config: SceneConfig): SceneStateType {
    if (!config.subjectPresent) {
      return 'EMPTY_CHAIR';
    }
    if (config.state === 'CONFRONTATION') {
      return 'CONFRONTATION';
    }
    if (config.state === 'SILENCE') {
      return 'SILENCE';
    }
    if (config.fearLevel >= 80) {
      return 'MAX_FEAR';
    }
    if (config.fearLevel >= 50) {
      return 'TENSE';
    }
    return 'NORMAL';
  }

  /**
   * Render NORMAL state - calm interrogation room
   */
  private renderNormal(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Background walls
    this.drawWall(ctx, width, height);
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp
    this.drawLamp(ctx, width, height, { r: 255, g: 209, b: 102 }, 0.6);
    
    // Subject silhouette (calm)
    if (config.subjectPresent) {
      this.drawSubject(ctx, width, height, 'calm');
    }
  }

  /**
   * Render TENSE state - increased tension
   */
  private renderTense(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Background walls (slightly darker)
    this.drawWall(ctx, width, height, { r: 8, g: 12, b: 10 });
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp (brighter, more focused)
    this.drawLamp(ctx, width, height, { r: 255, g: 220, b: 120 }, 0.7);
    
    // Subject silhouette (tense)
    if (config.subjectPresent) {
      this.drawSubject(ctx, width, height, 'tense');
    }
  }

  /**
   * Render MAX_FEAR state - screen flicker, strong scanlines
   */
  private renderMaxFear(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Flicker effect
    const flicker = Math.sin(this.frameTime * 20) > 0.5;
    const bgColor = flicker 
      ? { r: 15, g: 20, b: 18 } 
      : { r: 8, g: 10, b: 9 };
    
    this.drawWall(ctx, width, height, bgColor);
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp (flickering, intense)
    const lampIntensity = 0.5 + Math.sin(this.frameTime * 15) * 0.3;
    this.drawLamp(ctx, width, height, { r: 255, g: 200, b: 80 }, lampIntensity);
    
    // Subject silhouette (fearful)
    if (config.subjectPresent) {
      this.drawSubject(ctx, width, height, 'fearful');
    }
  }

  /**
   * Render EMPTY_CHAIR state - subject gone, recorder still on
   */
  private renderEmptyChair(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Background walls
    this.drawWall(ctx, width, height, { r: 10, g: 14, b: 12 });
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp (dim)
    this.drawLamp(ctx, width, height, { r: 200, g: 180, b: 100 }, 0.3);
    
    // Empty chair
    this.drawEmptyChair(ctx, width, height);
  }

  /**
   * Render CONFRONTATION state - red/amber alert frame, subtle shake
   */
  private renderConfrontation(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Shake offset
    const shakeX = (Math.random() - 0.5) * 2;
    const shakeY = (Math.random() - 0.5) * 2;
    
    ctx.save();
    ctx.translate(shakeX, shakeY);
    
    // Background walls (red tint)
    this.drawWall(ctx, width, height, { r: 20, g: 10, b: 10 });
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp (red/amber)
    this.drawLamp(ctx, width, height, { r: 255, g: 100, b: 50 }, 0.8);
    
    // Subject silhouette (confronted)
    if (config.subjectPresent) {
      this.drawSubject(ctx, width, height, 'confronted');
    }
    
    // Alert frame overlay
    this.drawAlertFrame(ctx, width, height);
    
    ctx.restore();
  }

  /**
   * Render SILENCE state - no motion, only recorder blink
   */
  private renderSilence(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    config: SceneConfig
  ): void {
    // Background walls (very dim)
    this.drawWall(ctx, width, height, { r: 8, g: 10, b: 9 });
    
    // Table
    this.drawTable(ctx, width, height);
    
    // Overhead lamp (very dim)
    this.drawLamp(ctx, width, height, { r: 150, g: 140, b: 100 }, 0.2);
    
    // Subject silhouette (still)
    if (config.subjectPresent) {
      this.drawSubject(ctx, width, height, 'still');
    }
  }

  /**
   * Draw wall background
   */
  private drawWall(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: Color = { r: 11, g: 15, b: 13 }
  ): void {
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.fillRect(0, 0, width, height);
    
    // Add subtle texture
    for (let y = 0; y < height; y += 4) {
      for (let x = 0; x < width; x += 4) {
        const noise = Math.random() * 3;
        ctx.fillStyle = `rgb(${Math.max(0, color.r - noise)}, ${Math.max(0, color.g - noise)}, ${Math.max(0, color.b - noise)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  /**
   * Draw table
   */
  private drawTable(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const tableY = Math.floor(height * 0.6);
    const tableWidth = Math.floor(width * 0.6);
    const tableX = Math.floor((width - tableWidth) / 2);
    const tableHeight = Math.floor(height * 0.15);
    
    // Table top
    ctx.fillStyle = 'rgb(40, 30, 20)';
    ctx.fillRect(tableX, tableY, tableWidth, tableHeight);
    
    // Table edge highlight
    ctx.fillStyle = 'rgb(60, 45, 30)';
    ctx.fillRect(tableX, tableY, tableWidth, 2);
    
    // Table legs
    const legWidth = 4;
    ctx.fillStyle = 'rgb(30, 25, 15)';
    ctx.fillRect(tableX + 10, tableY + tableHeight, legWidth, height - tableY - tableHeight);
    ctx.fillRect(tableX + tableWidth - 10 - legWidth, tableY + tableHeight, legWidth, height - tableY - tableHeight);
    
    // Tape recorder on table
    const recorderX = tableX + Math.floor(tableWidth * 0.7);
    const recorderY = tableY + 5;
    const recorderWidth = 20;
    const recorderHeight = 12;
    
    ctx.fillStyle = 'rgb(45, 45, 45)';
    ctx.fillRect(recorderX, recorderY, recorderWidth, recorderHeight);
    
    // Recorder buttons
    ctx.fillStyle = 'rgb(60, 60, 60)';
    ctx.fillRect(recorderX + 2, recorderY + 3, 4, 4);
    ctx.fillRect(recorderX + 8, recorderY + 3, 4, 4);
  }

  /**
   * Draw overhead lamp with light cone
   */
  private drawLamp(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    color: Color,
    intensity: number
  ): void {
    const lampX = Math.floor(width / 2);
    const lampY = Math.floor(height * 0.15);
    const tableY = Math.floor(height * 0.6);
    
    // Light cone (gradient)
    const gradient = ctx.createLinearGradient(lampX, lampY, lampX, tableY);
    const alpha = intensity * 0.3;
    gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`);
    gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(lampX - width * 0.3, lampY);
    ctx.lineTo(lampX + width * 0.3, lampY);
    ctx.lineTo(lampX + width * 0.25, tableY);
    ctx.lineTo(lampX - width * 0.25, tableY);
    ctx.closePath();
    ctx.fill();
    
    // Lamp fixture
    ctx.fillStyle = `rgb(${Math.floor(color.r * 0.5)}, ${Math.floor(color.g * 0.5)}, ${Math.floor(color.b * 0.5)})`;
    ctx.fillRect(lampX - 8, lampY - 3, 16, 6);
    
    // Lamp bulb
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Draw subject silhouette
   */
  private drawSubject(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    mood: 'calm' | 'tense' | 'fearful' | 'confronted' | 'still'
  ): void {
    const tableY = Math.floor(height * 0.6);
    const subjectX = Math.floor(width / 2);
    const subjectY = tableY - 5;
    const subjectWidth = 30;
    const subjectHeight = 50;
    
    // Base color based on mood
    let color: Color;
    switch (mood) {
      case 'tense':
        color = { r: 80, g: 70, b: 60 };
        break;
      case 'fearful':
        color = { r: 60, g: 50, b: 40 };
        break;
      case 'confronted':
        color = { r: 100, g: 80, b: 70 };
        break;
      default:
        color = { r: 70, g: 65, b: 55 };
    }
    
    // Head
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.beginPath();
    ctx.arc(subjectX, subjectY - subjectHeight + 15, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Shoulders
    ctx.fillRect(subjectX - 15, subjectY - subjectHeight + 25, 30, 8);
    
    // Body
    ctx.fillRect(subjectX - 10, subjectY - subjectHeight + 33, 20, subjectHeight - 20);
    
    // Arms position based on mood
    if (mood === 'tense' || mood === 'fearful') {
      // Arms up/defensive
      ctx.fillRect(subjectX - 15, subjectY - subjectHeight + 35, 5, 15);
      ctx.fillRect(subjectX + 10, subjectY - subjectHeight + 35, 5, 15);
    } else if (mood === 'confronted') {
      // Arms crossed
      ctx.fillRect(subjectX - 18, subjectY - subjectHeight + 40, 12, 5);
      ctx.fillRect(subjectX + 6, subjectY - subjectHeight + 40, 12, 5);
    } else {
      // Arms down
      ctx.fillRect(subjectX - 12, subjectY - subjectHeight + 35, 4, 20);
      ctx.fillRect(subjectX + 8, subjectY - subjectHeight + 35, 4, 20);
    }
  }

  /**
   * Draw empty chair
   */
  private drawEmptyChair(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const tableY = Math.floor(height * 0.6);
    const chairX = Math.floor(width / 2);
    const chairY = tableY - 5;
    
    // Chair back
    ctx.fillStyle = 'rgb(50, 40, 30)';
    ctx.fillRect(chairX - 12, chairY - 40, 24, 4);
    ctx.fillRect(chairX - 12, chairY - 40, 4, 35);
    ctx.fillRect(chairX + 8, chairY - 40, 4, 35);
    
    // Chair seat
    ctx.fillRect(chairX - 12, chairY - 10, 24, 4);
    
    // Chair legs
    ctx.fillRect(chairX - 10, chairY - 6, 3, 10);
    ctx.fillRect(chairX + 7, chairY - 6, 3, 10);
  }

  /**
   * Draw alert frame overlay
   */
  private drawAlertFrame(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ): void {
    const thickness = 3;
    const color = { r: 255, g: 100, b: 50 };
    
    ctx.strokeStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.lineWidth = thickness;
    ctx.strokeRect(thickness / 2, thickness / 2, width - thickness, height - thickness);
    
    // Corner markers
    const cornerSize = 8;
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    
    // Top-left
    ctx.fillRect(0, 0, cornerSize, thickness);
    ctx.fillRect(0, 0, thickness, cornerSize);
    
    // Top-right
    ctx.fillRect(width - cornerSize, 0, cornerSize, thickness);
    ctx.fillRect(width - thickness, 0, thickness, cornerSize);
    
    // Bottom-left
    ctx.fillRect(0, height - thickness, cornerSize, thickness);
    ctx.fillRect(0, height - cornerSize, thickness, cornerSize);
    
    // Bottom-right
    ctx.fillRect(width - cornerSize, height - thickness, cornerSize, thickness);
    ctx.fillRect(width - thickness, height - cornerSize, thickness, cornerSize);
  }

  /**
   * Draw recorder indicator
   */
  private drawRecorder(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    state: SceneStateType
  ): void {
    const recorderX = width - 25;
    const recorderY = 5;
    
    // Blink based on state
    const blink = state === 'MAX_FEAR' 
      ? Math.sin(this.frameTime * 20) > 0
      : Math.sin(this.frameTime * 2) > 0;
    
    if (blink) {
      ctx.fillStyle = 'rgb(239, 71, 111)';
      ctx.beginPath();
      ctx.arc(recorderX, recorderY, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

