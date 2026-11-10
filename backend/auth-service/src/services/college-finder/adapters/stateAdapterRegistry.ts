/**
 * College Finder — State Counselling Adapter Registry (Phase 9)
 *
 * Central registry managing all registered state counselling adapters.
 */

import { IStateCounsellingAdapter, StateStream } from './types';
import { MaharashtraMhtCetAdapter } from './MaharashtraMhtCetAdapter';
import { KarnatakaKcetAdapter } from './KarnatakaKcetAdapter';
import { TamilNaduTneaAdapter } from './TamilNaduTneaAdapter';
import { WestBengalWbjeeAdapter } from './WestBengalWbjeeAdapter';
import { UttarPradeshUptacAdapter } from './UttarPradeshUptacAdapter';
import { MaharashtraNeetMedicalAdapter } from './MaharashtraNeetMedicalAdapter';
import { KarnatakaNeetMedicalAdapter } from './KarnatakaNeetMedicalAdapter';
import { TamilNaduNeetMedicalAdapter } from './TamilNaduNeetMedicalAdapter';
import { ClatLawAdapter } from './ClatLawAdapter';
import { AiletLawAdapter } from './AiletLawAdapter';
import { CuetCentralUnivAdapter } from './CuetCentralUnivAdapter';

class StateAdapterRegistry {
  private adapters: Map<string, IStateCounsellingAdapter> = new Map();

  constructor() {
    this.register(new MaharashtraMhtCetAdapter());
    this.register(new KarnatakaKcetAdapter());
    this.register(new TamilNaduTneaAdapter());
    this.register(new WestBengalWbjeeAdapter());
    this.register(new UttarPradeshUptacAdapter());
    this.register(new MaharashtraNeetMedicalAdapter());
    this.register(new KarnatakaNeetMedicalAdapter());
    this.register(new TamilNaduNeetMedicalAdapter());
    // Phase 10: Law & Central Universities
    this.register(new ClatLawAdapter());
    this.register(new AiletLawAdapter());
    this.register(new CuetCentralUnivAdapter());
  }

  public register(adapter: IStateCounsellingAdapter): void {
    const key = `${adapter.state.toLowerCase()}:${adapter.stream.toLowerCase()}`;
    this.adapters.set(key, adapter);
    this.adapters.set(adapter.counsellingBody.toLowerCase(), adapter);
    this.adapters.set(adapter.exam.toLowerCase(), adapter);
  }

  public getAdapter(state: string, stream: StateStream = 'Engineering'): IStateCounsellingAdapter | undefined {
    const key = `${state.toLowerCase()}:${stream.toLowerCase()}`;
    return this.adapters.get(key) || this.adapters.get(state.toLowerCase());
  }

  public getAdapterByExam(exam: string): IStateCounsellingAdapter | undefined {
    return this.adapters.get(exam.toLowerCase());
  }

  public getAdapterByCounsellingBody(counsellingBody: string): IStateCounsellingAdapter | undefined {
    return this.adapters.get(counsellingBody.toLowerCase());
  }

  public getAllAdapters(): IStateCounsellingAdapter[] {
    const unique = new Set<IStateCounsellingAdapter>();
    for (const a of this.adapters.values()) {
      unique.add(a);
    }
    return Array.from(unique);
  }

  public getSupportedStates(): string[] {
    return ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Uttar Pradesh'];
  }
}

export const stateAdapterRegistry = new StateAdapterRegistry();

export function getRegisteredAdapters(): IStateCounsellingAdapter[] {
  return stateAdapterRegistry.getAllAdapters();
}

export function getAdapter(state: string, stream: StateStream = 'Engineering'): IStateCounsellingAdapter | undefined {
  return stateAdapterRegistry.getAdapter(state, stream);
}

export function getAdapterByCounsellingBody(counsellingBody: string): IStateCounsellingAdapter | undefined {
  return stateAdapterRegistry.getAdapterByCounsellingBody(counsellingBody);
}

export function getAdapterByExam(exam: string): IStateCounsellingAdapter | undefined {
  return stateAdapterRegistry.getAdapterByExam(exam);
}
