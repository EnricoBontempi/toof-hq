/**
 * Exact TypeScript port of CPython 3.x `random.Random` (MT19937)
 * implementing `seed(int)`, `getrandbits`, `_randbelow`, `choice`, and `sample`.
 *
 * Guarantees bit-for-bit identical sampling and presenter assignment
 * compared to `business_plan/04_modello.py` (`random.Random(self.seme)`).
 */

const N = 624;
const M = 397;
const MATRIX_A = 0x9908b0df;
const UPPER_MASK = 0x80000000;
const LOWER_MASK = 0x7fffffff;

export class PythonRandom {
  private mt = new Uint32Array(N);
  private index = N;

  constructor(seed: number = 1) {
    this.seed(seed);
  }

  private initGenrand(s: number): void {
    this.mt[0] = s >>> 0;
    for (let i = 1; i < N; i++) {
      const prev = this.mt[i - 1];
      this.mt[i] = (Math.imul(1812433253, prev ^ (prev >>> 30)) + i) >>> 0;
    }
    this.index = N;
  }

  private initByArray(initKey: number[]): void {
    this.initGenrand(19650218);
    let i = 1;
    let j = 0;
    const keyLength = initKey.length;
    let k = N > keyLength ? N : keyLength;
    for (; k > 0; k--) {
      const prev = this.mt[i - 1];
      this.mt[i] =
        ((this.mt[i] ^ Math.imul(prev ^ (prev >>> 30), 1664525)) +
          (initKey[j] >>> 0) +
          j) >>>
        0;
      i++;
      j++;
      if (i >= N) {
        this.mt[0] = this.mt[N - 1];
        i = 1;
      }
      if (j >= keyLength) {
        j = 0;
      }
    }
    for (k = N - 1; k > 0; k--) {
      const prev = this.mt[i - 1];
      this.mt[i] =
        ((this.mt[i] ^ Math.imul(prev ^ (prev >>> 30), 1566083941)) - i) >>> 0;
      i++;
      if (i >= N) {
        this.mt[0] = this.mt[N - 1];
        i = 1;
      }
    }
    this.mt[0] = 0x80000000;
  }

  seed(seedVal: number): void {
    const absInt = BigInt(Math.abs(Math.trunc(seedVal)));
    if (absInt === 0n) {
      this.initByArray([0]);
      return;
    }
    const key: number[] = [];
    let n = absInt;
    while (n > 0n) {
      key.push(Number(n & 0xffffffffn));
      n >>= 32n;
    }
    this.initByArray(key);
  }

  genrandInt32(): number {
    let y: number;
    if (this.index >= N) {
      let kk: number;
      for (kk = 0; kk < N - M; kk++) {
        y = (this.mt[kk] & UPPER_MASK) | (this.mt[kk + 1] & LOWER_MASK);
        this.mt[kk] =
          (this.mt[kk + M] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      for (; kk < N - 1; kk++) {
        y = (this.mt[kk] & UPPER_MASK) | (this.mt[kk + 1] & LOWER_MASK);
        this.mt[kk] =
          (this.mt[kk + (M - N)] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      y = (this.mt[N - 1] & UPPER_MASK) | (this.mt[0] & LOWER_MASK);
      this.mt[N - 1] =
        (this.mt[M - 1] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      this.index = 0;
    }
    y = this.mt[this.index++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  getrandbits(k: number): number {
    if (k <= 0) return 0;
    if (k <= 32) {
      return this.genrandInt32() >>> (32 - k);
    }
    throw new Error(`getrandbits(${k}) > 32 not needed for simulator`);
  }

  randbelow(n: number): number {
    if (n <= 0) return 0;
    const k = 32 - Math.clz32(n);
    let r = this.getrandbits(k);
    while (r >= n) {
      r = this.getrandbits(k);
    }
    return r;
  }

  choice<T>(seq: readonly T[]): T {
    if (seq.length === 0) {
      throw new Error("Cannot choose from an empty sequence");
    }
    return seq[this.randbelow(seq.length)];
  }

  sample<T>(population: readonly T[], k: number): T[] {
    const n = population.length;
    if (k < 0 || k > n) {
      throw new Error("Sample larger than population or is negative");
    }
    const result: T[] = new Array(k);
    let setsize = 21;
    if (k > 5) {
      setsize += Math.pow(4, Math.ceil(Math.log(k * 3) / Math.log(4)));
    }
    if (n <= setsize) {
      const pool = population.slice();
      for (let i = 0; i < k; i++) {
        const j = this.randbelow(n - i);
        result[i] = pool[j];
        pool[j] = pool[n - i - 1];
      }
    } else {
      const selected = new Set<number>();
      for (let i = 0; i < k; i++) {
        let j = this.randbelow(n);
        while (selected.has(j)) {
          j = this.randbelow(n);
        }
        selected.add(j);
        result[i] = population[j];
      }
    }
    return result;
  }
}
