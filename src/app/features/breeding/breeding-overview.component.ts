import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-breeding-overview',
  standalone: true,
  imports: [MatButtonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-heading">
      <div>
        <p class="eyebrow">Peruvedai breeding</p>
        <h1>Foundation flock & breeding program</h1>
        <p class="subtitle">Source: AMS Peruvedai Farm · 48 birds · 12 males · 36 females · Age: 60 days</p>
      </div>
      <button mat-flat-button class="primary-action"><mat-icon>add</mat-icon> Add bird</button>
    </section>

    <div class="alert-banner">
      <mat-icon>warning</mat-icon>
      <div>
        <strong>Parentage documentation is unavailable. These birds should be treated as foundation candidates rather than genetically verified pure Peruvedai.</strong>
        <p>Breed purity has not been independently verified.</p>
      </div>
    </div>

    <section class="metric-grid">
      <article class="metric-card green"><div class="metric-top"><span>Total birds</span><span class="metric-icon"><mat-icon>pets</mat-icon></span></div><strong>48</strong><small>foundation flock</small></article>
      <article class="metric-card gold"><div class="metric-top"><span>Males</span><span class="metric-icon"><mat-icon>male</mat-icon></span></div><strong>12</strong><small>breeding candidates</small></article>
      <article class="metric-card blue"><div class="metric-top"><span>Females</span><span class="metric-icon"><mat-icon>female</mat-icon></span></div><strong>36</strong><small>selection pending</small></article>
      <article class="metric-card rose"><div class="metric-top"><span>Breed status</span><span class="metric-icon"><mat-icon>warning</mat-icon></span></div><strong>FOUNDATION_CANDIDATE</strong><small>source claimed only</small></article>
    </section>

    <section class="content-grid">
      <article class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Flock</p><h2>Bird allocation</h2></div></div>
        <table>
          <thead><tr><th>Bird ID</th><th>Sex</th><th>Age</th><th>Status</th><th>Breed status</th></tr></thead>
          <tbody>
            <tr><td>M01</td><td>Male</td><td>60d</td><td>ACTIVE</td><td>FOUNDATION_CANDIDATE</td></tr>
            <tr><td>M02</td><td>Male</td><td>60d</td><td>ACTIVE</td><td>FOUNDATION_CANDIDATE</td></tr>
            <tr><td>F01</td><td>Female</td><td>60d</td><td>ACTIVE</td><td>FOUNDATION_CANDIDATE</td></tr>
            <tr><td>F02</td><td>Female</td><td>60d</td><td>ACTIVE</td><td>FOUNDATION_CANDIDATE</td></tr>
          </tbody>
        </table>
      </article>

      <article class="panel">
        <div class="panel-heading"><div><p class="eyebrow">Breeding plan</p><h2>Controlled family allocation</h2></div></div>
        <div class="family-list">
          <div class="family-item"><span class="tag">A</span><div><strong>Family A</strong><small>Male M01 · Females F01–F08</small></div></div>
          <div class="family-item"><span class="tag accent">B</span><div><strong>Family B</strong><small>Male M02 · Females F09–F16</small></div></div>
          <div class="family-item"><span class="tag blue">C</span><div><strong>Family C</strong><small>Male M03 · Females F17–F24</small></div></div>
          <div class="family-item"><span class="tag gold">D</span><div><strong>Family D</strong><small>Male M04 · Females F25–F32</small></div></div>
        </div>
      </article>
    </section>
  `,
  styles: [`
    :host { display:block; }
    .page-heading { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:24px; }
    .eyebrow { text-transform: uppercase; letter-spacing: .12em; font-size: 11px; font-weight: 700; color: #799082; margin:0 0 8px; }
    h1 { margin:0; font-size:30px; color:#203a2a; letter-spacing:-.04em; }
    .subtitle { margin:8px 0 0; color:#7a8a82; }
    .primary-action { background:#376b4e !important; color:#fff !important; border-radius:12px !important; padding:22px 18px !important; font-weight:700 !important; }
    .alert-banner { display:flex; gap:12px; align-items:flex-start; background:#fff4d5; border:1px solid #ecd39a; color:#5d4a1d; border-radius:16px; padding:18px; margin-bottom:20px; }
    .alert-banner mat-icon { color:#b0802c; }
    .alert-banner strong { display:block; margin-bottom:4px; }
    .alert-banner p { margin:0; color:#7b6232; }
    .metric-grid { display:grid; grid-template-columns:repeat(4, 1fr); gap:16px; margin-bottom:20px; }
    .metric-card { background:#fff; border:1px solid #e8eee9; border-radius:16px; padding:18px; box-shadow:0 4px 16px #315f4210; }
    .metric-top { display:flex; justify-content:space-between; align-items:center; color:#7b8b81; font-size:12px; font-weight:600; }
    .metric-icon { width:34px; height:34px; border-radius:10px; display:grid; place-items:center; }
    .metric-icon mat-icon { font-size:19px; width:19px; height:19px; }
    .metric-card strong { display:block; color:#244132; font-size:24px; margin:14px 0 3px; letter-spacing:-.05em; }
    .metric-card small { color:#8a9990; font-size:11px; }
    .metric-card.green .metric-icon { background:#e2f2e5; color:#458761; }
    .metric-card.gold .metric-icon { background:#fff4d6; color:#b38a2d; }
    .metric-card.blue .metric-icon { background:#e2f0f5; color:#538aa0; }
    .metric-card.rose .metric-icon { background:#f8e7e4; color:#b86c61; }
    .content-grid { display:grid; grid-template-columns:1.3fr 1fr; gap:18px; }
    .panel { background:#fff; border:1px solid #e8eee9; border-radius:18px; padding:22px; box-shadow:0 4px 16px #315f4208; }
    .panel-heading { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:18px; }
    .panel h2 { color:#284634; font-size:17px; margin:0; letter-spacing:-.02em; }
    table { width:100%; border-collapse:collapse; }
    th, td { padding:12px 10px; border-bottom:1px solid #edf1ed; text-align:left; color:#284634; }
    th { font-size:12px; text-transform:uppercase; color:#7d8b81; letter-spacing:.08em; }
    .family-list { display:flex; flex-direction:column; gap:12px; }
    .family-item { display:flex; gap:12px; align-items:center; padding:12px; border:1px solid #edf1ed; border-radius:12px; background:#f9fbfa; }
    .tag { display:grid; place-items:center; width:32px; height:32px; border-radius:10px; background:#e5f3eb; color:#226349; font-weight:700; }
    .tag.accent { background:#fbe7d5; color:#a65d13; }
    .tag.blue { background:#dfeef7; color:#255d82; }
    .tag.gold { background:#f9edd5; color:#8e6721; }
    .family-item strong { display:block; color:#284634; }
    .family-item small { color:#75857b; }
    @media (max-width:900px){ .metric-grid{grid-template-columns:repeat(2,1fr);} .content-grid{grid-template-columns:1fr;} .page-heading{flex-direction:column; align-items:flex-start;} }
  `]
})
export class BreedingOverviewComponent {
  protected readonly population = signal({
    flock: '48',
    males: '12',
    females: '36',
    breedStatus: 'FOUNDATION_CANDIDATE'
  });
}
