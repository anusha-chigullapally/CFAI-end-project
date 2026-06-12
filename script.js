/* ═══════════════════════════════════════════════════════════════
   SORTING ALGORITHM ANALYSIS STUDIO  —  script.js
   Full implementation: algorithms, visualiser, charts, export
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────── STATE ── */
const state = {
  algoA: null, algoB: null,
  dataset: [],
  datasetType: 'random',
  datasetSize: 50,
  speed: 1,
  soundEnabled: false,
  isRunning: false,
  isPaused: false,
  isDone: { a: false, b: false },
  stats: {
    a: { comparisons: 0, swaps: 0, timeMs: 0, startTime: 0, history: [] },
    b: { comparisons: 0, swaps: 0, timeMs: 0, startTime: 0, history: [] }
  },
  benchResults: null,
  animFrameId: null,
  stepsA: null, stepsB: null,
  stepIdxA: 0, stepIdxB: 0,
  canvasArrA: [], canvasArrB: [],
  highlightA: {}, highlightB: {},
  chartCmpsCtx: null, chartSwpsCtx: null, chartTimeCtx: null,
  chartCmpsData: { a: [], b: [], labels: [] },
  chartSwpsData: { a: [], b: [], labels: [] },
  chartTimeData: { a: 0, b: 0 },
};

/* ──────────────────────────────────────────── ALGO METADATA ── */
const ALGO_META = {
  bubble:    { name:'Bubble Sort',    best:'O(n)',      avg:'O(n²)',      worst:'O(n²)',     space:'O(1)',   stable:true  },
  selection: { name:'Selection Sort', best:'O(n²)',     avg:'O(n²)',      worst:'O(n²)',     space:'O(1)',   stable:false },
  insertion: { name:'Insertion Sort', best:'O(n)',      avg:'O(n²)',      worst:'O(n²)',     space:'O(1)',   stable:true  },
  merge:     { name:'Merge Sort',     best:'O(n log n)',avg:'O(n log n)', worst:'O(n log n)',space:'O(n)',   stable:true  },
  quick:     { name:'Quick Sort',     best:'O(n log n)',avg:'O(n log n)', worst:'O(n²)',     space:'O(log n)',stable:false },
  heap:      { name:'Heap Sort',      best:'O(n log n)',avg:'O(n log n)', worst:'O(n log n)',space:'O(1)',   stable:false },
  counting:  { name:'Counting Sort',  best:'O(n+k)',    avg:'O(n+k)',     worst:'O(n+k)',    space:'O(k)',   stable:true  },
  radix:     { name:'Radix Sort',     best:'O(nk)',     avg:'O(nk)',      worst:'O(nk)',     space:'O(n+k)', stable:true  },
  bucket:    { name:'Bucket Sort',    best:'O(n+k)',    avg:'O(n+k)',     worst:'O(n²)',     space:'O(n)',   stable:true  },
};

const ALGO_INFO = {
  bubble: {
    def: 'Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if out of order. The largest unsorted element "bubbles up" to its correct position in each pass.',
    principle: 'Compare adjacent pairs; after each full pass, the largest unsorted element is placed at the end. Repeat until no swaps occur.',
    advantages: ['Simple to implement and understand','In-place (O(1) extra space)','Detects already-sorted arrays in O(n)'],
    disadvantages: ['O(n²) average and worst-case','Impractical for large datasets','Many writes/swaps per element'],
    useCases: ['Educational purposes','Very small datasets','Nearly-sorted lists with adaptive variant'],
    pseudo: `procedure bubbleSort(arr):
  n = length(arr)
  for i = 0 to n-1:
    swapped = false
    for j = 0 to n-i-2:
      if arr[j] > arr[j+1]:
        swap(arr[j], arr[j+1])
        swapped = true
    if not swapped: break`,
  },
  selection: {
    def: 'Selection Sort divides the array into a sorted and unsorted portion. It repeatedly finds the minimum element from the unsorted portion and swaps it to the beginning of the unsorted region.',
    principle: 'Scan unsorted portion for minimum; place it at the start of unsorted region. Shrink unsorted region by 1 each pass.',
    advantages: ['Simple implementation','O(n) swaps (good when write operations are expensive)','In-place'],
    disadvantages: ['O(n²) always — no best-case benefit','Not stable','Slower than insertion sort in practice'],
    useCases: ['Situations where swapping is costly','Tiny arrays','When auxiliary memory is unavailable'],
    pseudo: `procedure selectionSort(arr):
  n = length(arr)
  for i = 0 to n-1:
    minIdx = i
    for j = i+1 to n-1:
      if arr[j] < arr[minIdx]:
        minIdx = j
    swap(arr[i], arr[minIdx])`,
  },
  insertion: {
    def: 'Insertion Sort builds a sorted subarray one element at a time by taking each new element and inserting it into its correct position within the already-sorted portion.',
    principle: 'Pick next element; shift sorted elements rightward until correct insertion point is found; insert.',
    advantages: ['Adaptive: O(n) for nearly-sorted data','Stable, in-place','Efficient for small arrays','Online: can sort as data arrives'],
    disadvantages: ['O(n²) average and worst-case','Slow for large random arrays'],
    useCases: ['Small arrays (n < 20)','Nearly-sorted data','Online/streaming sort','Inner loop of hybrid sorts like Timsort'],
    pseudo: `procedure insertionSort(arr):
  for i = 1 to length(arr)-1:
    key = arr[i]
    j = i - 1
    while j >= 0 and arr[j] > key:
      arr[j+1] = arr[j]
      j = j - 1
    arr[j+1] = key`,
  },
  merge: {
    def: 'Merge Sort is a divide-and-conquer algorithm that splits the array in half, recursively sorts each half, then merges the two sorted halves back together.',
    principle: 'Divide array into halves recursively until single elements; merge pairs back in sorted order.',
    advantages: ['Guaranteed O(n log n)','Stable','Works well for linked lists and external sort','Predictable performance'],
    disadvantages: ['O(n) extra space required','Overhead for small arrays','Cache performance worse than quicksort'],
    useCases: ['Large datasets','External sorting (disk)','Linked list sorting','When stability is required'],
    pseudo: `procedure mergeSort(arr, l, r):
  if l < r:
    mid = (l + r) / 2
    mergeSort(arr, l, mid)
    mergeSort(arr, mid+1, r)
    merge(arr, l, mid, r)

procedure merge(arr, l, mid, r):
  create temp arrays L, R
  copy halves into L, R
  merge L, R back into arr[l..r]`,
  },
  quick: {
    def: 'Quick Sort picks a pivot element, partitions the array so smaller elements go left and larger go right, then recursively sorts the partitions. Average-case performance is excellent.',
    principle: 'Choose pivot; partition around pivot; recursively sort sub-arrays on each side.',
    advantages: ['O(n log n) average case','In-place (O(log n) stack)','Cache-friendly','Fastest in practice for random data'],
    disadvantages: ['O(n²) worst case (sorted/reverse input)','Not stable','Recursive stack overflow risk'],
    useCases: ['General-purpose default sort','Large random datasets','When in-place sort needed','System sort libraries (introsort)'],
    pseudo: `procedure quickSort(arr, low, high):
  if low < high:
    pivotIdx = partition(arr, low, high)
    quickSort(arr, low, pivotIdx-1)
    quickSort(arr, pivotIdx+1, high)

procedure partition(arr, low, high):
  pivot = arr[high]
  i = low - 1
  for j = low to high-1:
    if arr[j] <= pivot:
      i++; swap(arr[i], arr[j])
  swap(arr[i+1], arr[high])
  return i + 1`,
  },
  heap: {
    def: 'Heap Sort first builds a max-heap from the input array, then repeatedly extracts the maximum element (placing it at the end) while restoring the heap property.',
    principle: 'Build max-heap in O(n); extract max n times, each heapify costs O(log n).',
    advantages: ['O(n log n) guaranteed — no bad inputs','In-place','No worst-case degradation'],
    disadvantages: ['Not stable','Poor cache performance','Slower than quicksort in practice','Complex implementation'],
    useCases: ['When worst-case guarantee matters','Embedded systems (no recursion needed)','Priority queue operations'],
    pseudo: `procedure heapSort(arr):
  buildMaxHeap(arr)
  for i = n-1 to 1:
    swap(arr[0], arr[i])
    heapify(arr, 0, i)

procedure heapify(arr, i, n):
  largest = i
  l = 2i+1; r = 2i+2
  if l < n and arr[l] > arr[largest]: largest = l
  if r < n and arr[r] > arr[largest]: largest = r
  if largest != i:
    swap(arr[i], arr[largest])
    heapify(arr, largest, n)`,
  },
  counting: {
    def: 'Counting Sort counts the frequency of each value in the input array, then reconstructs the sorted array using the cumulative count. Works only on integer keys within a bounded range.',
    principle: 'Count occurrences; compute prefix sums to find positions; place elements at correct indices.',
    advantages: ['O(n+k) time — linear!','Stable','Simple implementation'],
    disadvantages: ['Only works on non-negative integers','O(k) space — wasteful for large ranges','Not comparison-based'],
    useCases: ['Integer data in small range','Radix sort subroutine','Counting character frequencies'],
    pseudo: `procedure countingSort(arr, k):
  count = array of zeros size k+1
  for x in arr: count[x]++
  for i = 1 to k: count[i] += count[i-1]
  output = array size n
  for x in reverse(arr):
    output[count[x]-1] = x
    count[x]--
  return output`,
  },
  radix: {
    def: 'Radix Sort processes integers digit by digit from least significant to most significant, using a stable subroutine (usually counting sort) at each digit position.',
    principle: 'Sort by each digit position (LSD to MSD) using stable counting sort. After d passes, array is sorted.',
    advantages: ['O(nk) — linear for fixed-width integers','Stable','Can beat comparison sorts for integers'],
    disadvantages: ['Only for integers (or strings)','Extra space needed','k-dependent performance'],
    useCases: ['Large integer datasets with bounded digits','Fixed-length strings','Phone numbers, IDs'],
    pseudo: `procedure radixSort(arr):
  maxVal = max(arr)
  for exp = 1; maxVal/exp > 0; exp *= 10:
    countingSortByDigit(arr, exp)

procedure countingSortByDigit(arr, exp):
  extract digit = (arr[i]/exp) % 10
  standard counting sort on digit values`,
  },
  bucket: {
    def: 'Bucket Sort distributes elements into a fixed number of equally-sized buckets, sorts each bucket (often with insertion sort), then concatenates the sorted buckets.',
    principle: 'Map each element to a bucket by normalising to [0,1); sort each bucket; concatenate.',
    advantages: ['O(n+k) average for uniform distributions','Parallelisable','Stable when stable sub-sort used'],
    disadvantages: ['O(n²) worst case if all elements in one bucket','Requires extra space','Assumes uniform distribution'],
    useCases: ['Uniformly distributed floating-point data','Histogram-based sorting','External memory where buckets fit in RAM'],
    pseudo: `procedure bucketSort(arr):
  n = length(arr)
  buckets = array of n empty lists
  for x in arr:
    idx = floor(n * normalise(x))
    buckets[idx].append(x)
  for b in buckets: insertionSort(b)
  return concatenate(buckets)`,
  },
};

/* ──────────────────────────────────────────── STEP GENERATORS ── */
// Each generator yields step objects: { arr, comparing, swapping, sorted, pivot }

function* bubbleSortGen(arr) {
  const a = [...arr]; const n = a.length; const sorted = new Set();
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      yield { arr: [...a], comparing: [j, j+1], swapping: [], sorted: [...sorted], pivot: -1 };
      if (a[j] > a[j+1]) {
        [a[j], a[j+1]] = [a[j+1], a[j]];
        swapped = true;
        yield { arr: [...a], comparing: [], swapping: [j, j+1], sorted: [...sorted], pivot: -1 };
      }
    }
    sorted.add(n - 1 - i);
    if (!swapped) { for (let k=0;k<n;k++) sorted.add(k); break; }
  }
  sorted.add(0);
  yield { arr: [...a], comparing: [], swapping: [], sorted: [...sorted], pivot: -1, done: true };
}

function* selectionSortGen(arr) {
  const a = [...arr]; const n = a.length; const sorted = new Set();
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i+1; j < n; j++) {
      yield { arr: [...a], comparing: [minIdx, j], swapping: [], sorted: [...sorted], pivot: i };
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      yield { arr: [...a], comparing: [], swapping: [i, minIdx], sorted: [...sorted], pivot: -1 };
    }
    sorted.add(i);
  }
  sorted.add(n-1);
  yield { arr: [...a], comparing: [], swapping: [], sorted: [...sorted], pivot: -1, done: true };
}

function* insertionSortGen(arr) {
  const a = [...arr]; const n = a.length; const sorted = new Set([0]);
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      yield { arr: [...a], comparing: [j-1, j], swapping: [], sorted: [...sorted], pivot: -1 };
      if (a[j-1] > a[j]) {
        [a[j-1], a[j]] = [a[j], a[j-1]];
        yield { arr: [...a], comparing: [], swapping: [j-1, j], sorted: [...sorted], pivot: -1 };
        j--;
      } else break;
    }
    sorted.add(i);
  }
  yield { arr: [...a], comparing: [], swapping: [], sorted: [...Array.from({length:n},(_,i)=>i)], pivot: -1, done: true };
}

function* mergeSortGen(arr) {
  const a = [...arr]; const n = a.length;
  const steps = [];
  function merge(arr, l, m, r) {
    const L = arr.slice(l, m+1), R = arr.slice(m+1, r+1);
    let i=0, j=0, k=l;
    while (i<L.length && j<R.length) {
      steps.push({ arr:[...arr], comparing:[l+i, m+1+j], swapping:[], pivot:-1 });
      if (L[i]<=R[j]) { arr[k++]=L[i++]; } else { arr[k++]=R[j++]; }
      steps.push({ arr:[...arr], comparing:[], swapping:[k-1], pivot:-1 });
    }
    while (i<L.length) { arr[k++]=L[i++]; steps.push({ arr:[...arr], comparing:[], swapping:[k-1], pivot:-1 }); }
    while (j<R.length) { arr[k++]=R[j++]; steps.push({ arr:[...arr], comparing:[], swapping:[k-1], pivot:-1 }); }
  }
  function msort(arr, l, r) {
    if (l>=r) return;
    const m = Math.floor((l+r)/2);
    msort(arr, l, m); msort(arr, m+1, r);
    merge(arr, l, m, r);
  }
  msort(a, 0, n-1);
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

function* quickSortGen(arr) {
  const a = [...arr]; const n = a.length; const sorted = new Set();
  const steps = [];
  function partition(arr, lo, hi) {
    const pivot = arr[hi]; let i = lo - 1;
    for (let j=lo; j<hi; j++) {
      steps.push({ arr:[...arr], comparing:[j, hi], swapping:[], pivot:hi });
      if (arr[j]<=pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        if (i!==j) steps.push({ arr:[...arr], comparing:[], swapping:[i,j], pivot:hi });
      }
    }
    [arr[i+1], arr[hi]] = [arr[hi], arr[i+1]];
    steps.push({ arr:[...arr], comparing:[], swapping:[i+1, hi], pivot:-1 });
    return i+1;
  }
  function qsort(arr, lo, hi) {
    if (lo<hi) { const p=partition(arr,lo,hi); qsort(arr,lo,p-1); qsort(arr,p+1,hi); }
  }
  qsort(a, 0, n-1);
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

function* heapSortGen(arr) {
  const a = [...arr]; const n = a.length;
  const steps = [];
  function heapify(arr, n, i) {
    let largest=i, l=2*i+1, r=2*i+2;
    steps.push({ arr:[...arr], comparing:[i, l<n?l:i], swapping:[], pivot:i });
    if (l<n && arr[l]>arr[largest]) largest=l;
    if (r<n && arr[r]>arr[largest]) largest=r;
    if (largest!==i) {
      [arr[i], arr[largest]]=[arr[largest],arr[i]];
      steps.push({ arr:[...arr], comparing:[], swapping:[i,largest], pivot:-1 });
      heapify(arr, n, largest);
    }
  }
  for (let i=Math.floor(n/2)-1; i>=0; i--) heapify(a,n,i);
  for (let i=n-1; i>0; i--) {
    [a[0],a[i]]=[a[i],a[0]];
    steps.push({ arr:[...a], comparing:[], swapping:[0,i], pivot:-1 });
    heapify(a, i, 0);
  }
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

function* countingSortGen(arr) {
  const a = [...arr]; const n = a.length;
  const max = Math.max(...a); const min = Math.min(...a);
  const range = max - min + 1;
  const count = new Array(range).fill(0);
  const steps = [];
  for (let i=0;i<n;i++) { count[a[i]-min]++; steps.push({arr:[...a],comparing:[i],swapping:[],pivot:-1}); }
  for (let i=1;i<range;i++) count[i]+=count[i-1];
  const out = new Array(n);
  for (let i=n-1;i>=0;i--) {
    out[count[a[i]-min]-1]=a[i];
    count[a[i]-min]--;
    steps.push({arr:[...out.map(v=>v===undefined?0:v)],comparing:[],swapping:[count[a[i]-min]],pivot:-1});
  }
  for (let i=0;i<n;i++) a[i]=out[i];
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

function* radixSortGen(arr) {
  const a = [...arr]; const n = a.length;
  const steps = [];
  function countByDigit(arr, exp) {
    const out = new Array(n); const count = new Array(10).fill(0);
    for (let i=0;i<n;i++) { const d=Math.floor(arr[i]/exp)%10; count[d]++; steps.push({arr:[...arr],comparing:[i],swapping:[],pivot:-1}); }
    for (let i=1;i<10;i++) count[i]+=count[i-1];
    for (let i=n-1;i>=0;i--) {
      const d=Math.floor(arr[i]/exp)%10;
      out[count[d]-1]=arr[i]; count[d]--;
      steps.push({arr:[...out.map(v=>v===undefined?0:v)],comparing:[],swapping:[count[d]],pivot:-1});
    }
    for (let i=0;i<n;i++) arr[i]=out[i];
  }
  const maxVal = Math.max(...a);
  for (let exp=1; Math.floor(maxVal/exp)>0; exp*=10) countByDigit(a, exp);
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

function* bucketSortGen(arr) {
  const a = [...arr]; const n = a.length;
  const steps = [];
  const max = Math.max(...a)+1; const min = Math.min(...a);
  const bucketCount = Math.max(1, Math.floor(n/5));
  const buckets = Array.from({length:bucketCount}, ()=>[]);
  for (let i=0;i<n;i++) {
    const bi = Math.min(bucketCount-1, Math.floor(((a[i]-min)/(max-min))*bucketCount));
    buckets[bi].push(a[i]);
    steps.push({arr:[...a],comparing:[i],swapping:[],pivot:bi});
  }
  let idx=0;
  for (const b of buckets) {
    b.sort((x,y)=>x-y);
    for (const v of b) { a[idx]=v; steps.push({arr:[...a],comparing:[],swapping:[idx],pivot:-1}); idx++; }
  }
  steps.push({ arr:[...a], comparing:[], swapping:[], sorted:[...Array.from({length:n},(_,i)=>i)], pivot:-1, done:true });
  for (const s of steps) yield s;
}

const GENERATORS = { bubble: bubbleSortGen, selection: selectionSortGen, insertion: insertionSortGen, merge: mergeSortGen, quick: quickSortGen, heap: heapSortGen, counting: countingSortGen, radix: radixSortGen, bucket: bucketSortGen };

/* ──────────────────────────────────────────── INSTANT SORT (for bench) ── */
function instantSort(key, arr) {
  const a = [...arr]; let comps=0, swaps=0;
  const t0 = performance.now();
  function cmp(i,j) { comps++; return a[i]-a[j]; }
  function sw(i,j) { swaps++; [a[i],a[j]]=[a[j],a[i]]; }
  switch(key) {
    case 'bubble': {
      for (let i=0;i<a.length-1;i++) for (let j=0;j<a.length-i-1;j++) { comps++; if(a[j]>a[j+1]) sw(j,j+1); }
      break;
    }
    case 'selection': {
      for (let i=0;i<a.length-1;i++) { let m=i; for (let j=i+1;j<a.length;j++){comps++;if(a[j]<a[m])m=j;} if(m!==i)sw(i,m); }
      break;
    }
    case 'insertion': {
      for (let i=1;i<a.length;i++) { let j=i; while(j>0){comps++;if(a[j-1]>a[j]){sw(j-1,j);j--;}else break;} }
      break;
    }
    case 'merge': {
      function merge(l,r) { if(r-l<2)return; const m=Math.floor((l+r)/2); merge(l,m);merge(m,r); const tmp=a.slice(l,r); let i=0,j=m-l,k=l; while(i<m-l&&j<r-l){comps++;if(tmp[i]<=tmp[j])a[k++]=tmp[i++];else{a[k++]=tmp[j++];swaps++;}} while(i<m-l)a[k++]=tmp[i++]; while(j<r-l)a[k++]=tmp[j++]; } merge(0,a.length); break;
    }
    case 'quick': {
      function qsort(lo,hi){if(lo>=hi)return;let p=a[hi],i=lo-1;for(let j=lo;j<hi;j++){comps++;if(a[j]<=p){i++;sw(i,j);}}sw(i+1,hi);const pi=i+1;qsort(lo,pi-1);qsort(pi+1,hi);}qsort(0,a.length-1);break;
    }
    case 'heap': {
      function hfy(n,i){let l=2*i+1,r=2*i+2,lg=i;comps++;if(l<n&&a[l]>a[lg])lg=l;if(r<n&&a[r]>a[lg])lg=r;if(lg!==i){sw(i,lg);hfy(n,lg);}}
      for(let i=Math.floor(a.length/2)-1;i>=0;i--)hfy(a.length,i);
      for(let i=a.length-1;i>0;i--){sw(0,i);hfy(i,0);}
      break;
    }
    case 'counting': {
      const mx=Math.max(...a),mn=Math.min(...a),rng=mx-mn+1;const cnt=new Array(rng).fill(0);
      for(const v of a){comps++;cnt[v-mn]++;}
      for(let i=1;i<rng;i++)cnt[i]+=cnt[i-1];
      const out=new Array(a.length);for(let i=a.length-1;i>=0;i--){swaps++;out[cnt[a[i]-mn]-1]=a[i];cnt[a[i]-mn]--;}
      for(let i=0;i<a.length;i++)a[i]=out[i];
      break;
    }
    case 'radix': {
      const mx=Math.max(...a);
      function cbd(exp){const out=new Array(a.length),cnt=new Array(10).fill(0);for(let i=0;i<a.length;i++){comps++;cnt[Math.floor(a[i]/exp)%10]++;}for(let i=1;i<10;i++)cnt[i]+=cnt[i-1];for(let i=a.length-1;i>=0;i--){swaps++;out[cnt[Math.floor(a[i]/exp)%10]-1]=a[i];cnt[Math.floor(a[i]/exp)%10]--;}for(let i=0;i<a.length;i++)a[i]=out[i];}
      for(let e=1;Math.floor(mx/e)>0;e*=10)cbd(e);
      break;
    }
    case 'bucket': {
      const mx=Math.max(...a)+1,mn=Math.min(...a),bc=Math.max(1,Math.floor(a.length/5));
      const bs=Array.from({length:bc},()=>[]);
      for(const v of a){comps++;const bi=Math.min(bc-1,Math.floor(((v-mn)/(mx-mn))*bc));bs[bi].push(v);}
      let idx=0;for(const b of bs){b.sort((x,y)=>x-y);for(const v of b){swaps++;a[idx++]=v;}}
      break;
    }
  }
  return { comparisons: comps, swaps, timeMs: performance.now()-t0 };
}

/* ──────────────────────────────────────────── DATASET GENERATION ── */
function generateDataset(type, size) {
  switch (type) {
    case 'random':  return Array.from({length:size}, ()=>Math.floor(Math.random()*1000)+1);
    case 'nearly':  { const a=Array.from({length:size},(_,i)=>i+1); for(let i=0;i<Math.ceil(size*0.05);i++){const x=Math.floor(Math.random()*size),y=Math.floor(Math.random()*size);[a[x],a[y]]=[a[y],a[x]];} return a; }
    case 'reverse': return Array.from({length:size},(_,i)=>size-i);
    case 'few':     { const uniq=3; return Array.from({length:size},()=>Math.floor(Math.random()*uniq)*100+100); }
    default:        return Array.from({length:size},()=>Math.floor(Math.random()*1000)+1);
  }
}

/* ──────────────────────────────────────────── CANVAS DRAWING ── */
function drawBars(canvas, arr, comparing=[], swapping=[], sorted=[], pivot=-1) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  if (!arr || arr.length===0) return;
  const max = Math.max(...arr);
  const barW = W / arr.length;
  arr.forEach((val, i) => {
    const barH = (val / max) * (H - 8);
    let color;
    if (sorted.includes(i))       color = getVar('--col-sorted');
    else if (swapping.includes(i)) color = getVar('--col-swapping');
    else if (comparing.includes(i))color = getVar('--col-comparing');
    else if (pivot === i)         color = getVar('--col-pivot');
    else                          color = getVar('--col-default');
    ctx.fillStyle = color;
    const x = i * barW;
    const gap = barW > 4 ? 1 : 0;
    ctx.beginPath();
    ctx.roundRect(x + gap, H - barH, Math.max(1, barW - gap*2), barH, barW>6?[2,2,0,0]:[0]);
    ctx.fill();
  });
}

function getVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#4f8ef7';
}

function resizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  canvas.width  = rect.width  || 400;
  canvas.height = rect.height || 260;
}

/* ──────────────────────────────────────────── MINI CHARTS ── */
const chartInstances = {};

function drawLineChart(canvasId, dataA, dataB, labelA, labelB, title) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth || 400;
  const H = canvas.height;
  ctx.clearRect(0,0,W,H);
  const pad = {t:10, r:20, b:30, l:50};
  const w = W-pad.l-pad.r, h = H-pad.t-pad.b;
  const allVals = [...dataA, ...dataB];
  const maxV = allVals.length ? Math.max(...allVals) : 1;
  const minV = 0;
  const range = maxV - minV || 1;
  const n = Math.max(dataA.length, dataB.length);

  // grid lines
  ctx.strokeStyle = getVar('--glass-border'); ctx.lineWidth = 1;
  for (let i=0;i<=4;i++) {
    const y = pad.t + h - (i/4)*h;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l+w, y); ctx.stroke();
    ctx.fillStyle = getVar('--text-muted'); ctx.font = '10px Inter'; ctx.textAlign = 'right';
    ctx.fillText(Math.round((i/4)*maxV), pad.l-6, y+4);
  }

  function drawLine(data, color) {
    if (data.length < 2) return;
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath();
    data.forEach((v,i) => {
      const x = pad.l + (i/(n-1||1))*w;
      const y = pad.t + h - ((v-minV)/range)*h;
      i===0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    });
    ctx.stroke();
    // dot at end
    if (data.length) {
      const lx = pad.l + ((data.length-1)/(n-1||1))*w;
      const ly = pad.t + h - ((data[data.length-1]-minV)/range)*h;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(lx,ly,4,0,Math.PI*2); ctx.fill();
    }
  }

  drawLine(dataA, getVar('--accent-primary'));
  drawLine(dataB, getVar('--accent-secondary'));

  // legend
  ctx.font = '10px Inter'; ctx.textAlign = 'left';
  ctx.fillStyle = getVar('--accent-primary');   ctx.fillRect(pad.l, H-20, 12, 3); ctx.fillText(labelA||'A', pad.l+16, H-15);
  ctx.fillStyle = getVar('--accent-secondary'); ctx.fillRect(pad.l+80, H-20, 12, 3); ctx.fillText(labelB||'B', pad.l+96, H-15);
}

function drawBarChart(canvasId, dataA, dataB, labels, labelA, labelB) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth || 400;
  const H = canvas.height;
  ctx.clearRect(0,0,W,H);
  if (!labels || !labels.length) return;
  const pad = {t:10, r:20, b:40, l:55};
  const w = W-pad.l-pad.r, h = H-pad.t-pad.b;
  const allV = [...dataA,...dataB]; const maxV = allV.length ? Math.max(...allV) : 1;
  const n = labels.length; const groupW = w/n; const barW = groupW*0.35;

  // y-axis labels
  for (let i=0;i<=4;i++) {
    const y = pad.t + h - (i/4)*h;
    ctx.strokeStyle = getVar('--glass-border'); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(pad.l,y); ctx.lineTo(pad.l+w,y); ctx.stroke();
    ctx.fillStyle = getVar('--text-muted'); ctx.font='10px Inter'; ctx.textAlign='right';
    ctx.fillText(formatNum(Math.round((i/4)*maxV)), pad.l-6, y+4);
  }

  labels.forEach((lbl,i) => {
    const cx = pad.l + i*groupW + groupW/2;
    // bar A
    const hA = dataA[i] ? (dataA[i]/maxV)*h : 0;
    ctx.fillStyle = getVar('--accent-primary');
    ctx.beginPath(); ctx.roundRect(cx-barW-1, pad.t+h-hA, barW, hA, [2,2,0,0]); ctx.fill();
    // bar B
    const hB = dataB[i] ? (dataB[i]/maxV)*h : 0;
    ctx.fillStyle = getVar('--accent-secondary');
    ctx.beginPath(); ctx.roundRect(cx+1, pad.t+h-hB, barW, hB, [2,2,0,0]); ctx.fill();
    // x label
    ctx.fillStyle = getVar('--text-secondary'); ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(lbl, cx, pad.t+h+16);
  });

  // legend
  ctx.fillStyle = getVar('--accent-primary');   ctx.fillRect(pad.l,H-20,12,3); ctx.font='10px Inter'; ctx.textAlign='left'; ctx.fillStyle=getVar('--accent-primary');   ctx.fillText(labelA||'A',pad.l+16,H-15);
  ctx.fillStyle = getVar('--accent-secondary'); ctx.fillRect(pad.l+80,H-20,12,3); ctx.fillStyle=getVar('--accent-secondary'); ctx.fillText(labelB||'B',pad.l+96,H-15);
}

/* ──────────────────────────────────────────── PARTICLE BACKGROUND ── */
function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  particles = Array.from({length: 60}, () => ({
    x: Math.random()*W, y: Math.random()*H,
    vx: (Math.random()-0.5)*0.4, vy: (Math.random()-0.5)*0.4,
    r: Math.random()*2+1,
  }));

  function draw() {
    ctx.clearRect(0,0,W,H);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x<0) p.x=W; if (p.x>W) p.x=0;
      if (p.y<0) p.y=H; if (p.y>H) p.y=0;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = 'rgba(79,142,247,0.7)'; ctx.fill();
    });
    // connections
    particles.forEach((a,i) => particles.slice(i+1).forEach(b => {
      const d = Math.hypot(a.x-b.x, a.y-b.y);
      if (d < 120) {
        ctx.strokeStyle = `rgba(79,142,247,${0.15*(1-d/120)})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
      }
    }));
    requestAnimationFrame(draw);
  }
  draw();
}

/* ──────────────────────────────────────────── TOAST ── */
function toast(msg, type='info') {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { info:'ℹ️', success:'✅', error:'❌', warning:'⚠️' };
  t.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

/* ──────────────────────────────────────────── ANIMATED COUNTER ── */
function animateCounter(el, target, duration=600, suffix='') {
  const start = performance.now();
  const from = parseFloat(el.textContent.replace(/[^0-9.]/g,'')) || 0;
  function step(now) {
    const p = Math.min((now-start)/duration, 1);
    const ease = 1-Math.pow(1-p,3);
    el.textContent = formatNum(Math.round(from+(target-from)*ease)) + suffix;
    if (p<1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function formatNum(n) {
  if (n >= 1e6) return (n/1e6).toFixed(1)+'M';
  if (n >= 1e3) return (n/1e3).toFixed(1)+'K';
  return String(n);
}

/* ──────────────────────────────────────────── DOM HELPERS ── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

function setComplexityCard(side, key) {
  const s = side.toLowerCase();
  if (!key) {
    ['best','avg','worst','space','stable'].forEach(f => $(`c${s}-${f}`).textContent = '—');
    return;
  }
  const m = ALGO_META[key];
  $(`c${s}-best`).textContent   = m.best;
  $(`c${s}-avg`).textContent    = m.avg;
  $(`c${s}-worst`).textContent  = m.worst;
  $(`c${s}-space`).textContent  = m.space;
  $(`c${s}-stable`).textContent = m.stable ? '✅ Yes' : '❌ No';
}

function updateDashboard() {
  const { a, b } = state.stats;
  $('stat-size').textContent    = state.dataset.length ? state.dataset.length : '—';
  $('stat-comps').textContent   = state.dataset.length ? formatNum(a.comparisons + b.comparisons) : '—';
  $('stat-swaps').textContent   = state.dataset.length ? formatNum(a.swaps + b.swaps) : '—';
  $('stat-time').textContent    = (a.timeMs || b.timeMs) ? `${(a.timeMs+b.timeMs).toFixed(1)}ms` : '—';
  $('stat-mem').textContent     = state.dataset.length ? `~${(state.dataset.length * 8 / 1024).toFixed(1)} KB` : '—';
  const metas = [state.algoA, state.algoB].filter(Boolean).map(k => ALGO_META[k]);
  $('stat-complex').textContent = metas.length ? metas.map(m=>m.avg).join(' / ') : '—';
}

/* ──────────────────────────────────────────── VISUALISER LOOP ── */
const BASE_DELAY = 100; // ms at 1× speed

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let vizRunning = false, vizPaused = false, vizStepFlag = false;

async function runVisualisation() {
  const canvasA = $('canvas-a'), canvasB = $('canvas-b');
  resizeCanvas(canvasA); resizeCanvas(canvasB);

  if (!state.algoA || !state.algoB) { toast('Select both algorithms first.','error'); return; }
  if (!state.dataset.length)         { toast('Generate a dataset first.','error'); return; }

  vizRunning = true; vizPaused = false; vizStepFlag = false;
  setRunningUI(true);

  state.stepsA = GENERATORS[state.algoA]([...state.dataset]);
  state.stepsB = GENERATORS[state.algoB]([...state.dataset]);
  state.stats.a = { comparisons:0, swaps:0, timeMs:0, startTime: performance.now(), history:[] };
  state.stats.b = { comparisons:0, swaps:0, timeMs:0, startTime: performance.now(), history:[] };
  state.isDone = { a:false, b:false };

  let doneA = false, doneB = false;
  let stepCountA=0, stepCountB=0;
  const totalGuessA = estimateTotalSteps(state.algoA, state.dataset.length);
  const totalGuessB = estimateTotalSteps(state.algoB, state.dataset.length);

  updateStatus('Running…');

  while ((!doneA || !doneB) && vizRunning) {
    if (vizPaused) {
      if (vizStepFlag) vizStepFlag = false;
      else { await sleep(30); continue; }
    }

    // advance A
    if (!doneA) {
      const { value: s, done } = state.stepsA.next();
      if (done || s?.done) {
        doneA = true;
        state.stats.a.timeMs = performance.now() - state.stats.a.startTime;
        if (s?.arr) drawBars(canvasA, s.arr, [], [], s.arr.map((_,i)=>i), -1);
      } else if (s) {
        drawBars(canvasA, s.arr, s.comparing||[], s.swapping||[], s.sorted||[], s.pivot??-1);
        if (s.comparing?.length) state.stats.a.comparisons++;
        if (s.swapping?.length)  state.stats.a.swaps++;
        state.stats.a.history.push({t:performance.now()-state.stats.a.startTime, c:state.stats.a.comparisons, sw:state.stats.a.swaps});
        stepCountA++;
        $('live-comps-a').textContent = formatNum(state.stats.a.comparisons);
        $('live-swaps-a').textContent = formatNum(state.stats.a.swaps);
        $('live-time-a').textContent  = `${(performance.now()-state.stats.a.startTime).toFixed(0)}ms`;
        const pctA = Math.min(100, Math.round((stepCountA/totalGuessA)*100));
        $('prog-a').style.width = pctA+'%'; $('pct-a').textContent = pctA+'%';
        if (state.soundEnabled) playTick(s.arr[s.comparing?.[0]??0]||0);
      }
    }

    // advance B
    if (!doneB) {
      const { value: s, done } = state.stepsB.next();
      if (done || s?.done) {
        doneB = true;
        state.stats.b.timeMs = performance.now() - state.stats.b.startTime;
        if (s?.arr) drawBars(canvasB, s.arr, [], [], s.arr.map((_,i)=>i), -1);
      } else if (s) {
        drawBars(canvasB, s.arr, s.comparing||[], s.swapping||[], s.sorted||[], s.pivot??-1);
        if (s.comparing?.length) state.stats.b.comparisons++;
        if (s.swapping?.length)  state.stats.b.swaps++;
        state.stats.b.history.push({t:performance.now()-state.stats.b.startTime, c:state.stats.b.comparisons, sw:state.stats.b.swaps});
        stepCountB++;
        $('live-comps-b').textContent = formatNum(state.stats.b.comparisons);
        $('live-swaps-b').textContent = formatNum(state.stats.b.swaps);
        $('live-time-b').textContent  = `${(performance.now()-state.stats.b.startTime).toFixed(0)}ms`;
        const pctB = Math.min(100, Math.round((stepCountB/totalGuessB)*100));
        $('prog-b').style.width = pctB+'%'; $('pct-b').textContent = pctB+'%';
      }
    }

    // update live charts periodically
    if ((stepCountA+stepCountB) % 20 === 0) updateLiveCharts();

    const delay = BASE_DELAY / state.speed;
    await sleep(delay);
  }

  // finalise
  $('prog-a').style.width='100%'; $('pct-a').textContent='100%';
  $('prog-b').style.width='100%'; $('pct-b').textContent='100%';
  $('live-time-a').textContent = `${state.stats.a.timeMs.toFixed(1)}ms`;
  $('live-time-b').textContent = `${state.stats.b.timeMs.toFixed(1)}ms`;

  updateDashboard();
  updateLiveCharts();
  if (vizRunning) {
    updateStatus('Complete ✓');
    showResults();
    toast('Visualisation complete!','success');
  }
  vizRunning = false;
  setRunningUI(false);
}

function estimateTotalSteps(algo, n) {
  const t = { bubble:n*n, selection:n*n, insertion:n*n, merge:n*Math.log2(n||1)*4, quick:n*Math.log2(n||1)*3, heap:n*Math.log2(n||1)*3, counting:n*3, radix:n*4, bucket:n*2 };
  return (t[algo]||n*n) * 2;
}

function setRunningUI(running) {
  $('btn-play').disabled  = running;
  $('btn-pause').disabled = !running;
  $('btn-step').disabled  = !vizPaused;
  $('btn-reset').disabled = false;
}

function updateStatus(msg) {
  $('stat-status').textContent = msg;
}

function updateLiveCharts() {
  const n = Math.min(state.stats.a.history.length, state.stats.b.history.length);
  if (n < 2) return;
  const sample = Math.min(n, 40);
  const step = Math.max(1, Math.floor(n/sample));
  const da=[], db=[], sa=[], sb=[], lbls=[];
  for (let i=0;i<n;i+=step) {
    da.push(state.stats.a.history[i].c);
    db.push(state.stats.b.history[i].c);
    sa.push(state.stats.a.history[i].sw);
    sb.push(state.stats.b.history[i].sw);
    lbls.push(i);
  }
  drawLineChart('chart-comparisons', da, db, ALGO_META[state.algoA]?.name, ALGO_META[state.algoB]?.name);
  drawLineChart('chart-swaps', sa, sb, ALGO_META[state.algoA]?.name, ALGO_META[state.algoB]?.name);
  drawBarChart('chart-time',
    [state.stats.a.comparisons], [state.stats.b.comparisons],
    ['Now'],
    ALGO_META[state.algoA]?.name, ALGO_META[state.algoB]?.name
  );
}

/* ──────────────────────────────────────────── RESULTS ── */
function showResults() {
  const sec = $('section-results');
  sec.style.display = 'block';
  sec.scrollIntoView({ behavior:'smooth', block:'start' });

  const { a, b } = state.stats;
  const nameA = ALGO_META[state.algoA]?.name || 'A';
  const nameB = ALGO_META[state.algoB]?.name || 'B';

  // Winner
  const winner = a.timeMs < b.timeMs ? nameA : b.timeMs < a.timeMs ? nameB : 'Tie';
  const winnerLoser = a.timeMs < b.timeMs ? [nameA, nameB] : [nameB, nameA];
  $('results-winner').innerHTML = `
    <span class="winner-trophy">🏆</span>
    <div class="winner-title">Fastest Algorithm</div>
    <div class="winner-name">${winner}</div>
    <p style="color:var(--text-secondary);margin-top:0.5rem;font-size:0.9rem;">
      ${winner !== 'Tie' ? `${winner} finished in ${Math.min(a.timeMs,b.timeMs).toFixed(2)}ms vs ${Math.max(a.timeMs,b.timeMs).toFixed(2)}ms` : 'Both algorithms finished at the same time.'}
    </p>`;

  // Comparison cards
  const maxC = Math.max(a.comparisons, b.comparisons) || 1;
  const maxSw = Math.max(a.swaps, b.swaps) || 1;
  const maxT = Math.max(a.timeMs, b.timeMs) || 1;
  const memA = state.dataset.length * (ALGO_META[state.algoA]?.space.includes('n') ? 2 : 1) * 8;
  const memB = state.dataset.length * (ALGO_META[state.algoB]?.space.includes('n') ? 2 : 1) * 8;
  const maxMem = Math.max(memA, memB) || 1;

  function metricCard(title, vA, vB, maxV, fmt) {
    const wA = (vA/maxV*100).toFixed(1);
    const wB = (vB/maxV*100).toFixed(1);
    const betterA = vA <= vB;
    return `<div class="result-metric-card glass">
      <div class="result-metric-title">${title}</div>
      <div class="result-bar-pair">
        <div class="result-bar-item">
          <div class="result-bar-label"><span>${nameA}</span><span>${fmt(vA)}</span></div>
          <div class="result-bar"><div class="result-bar-fill ${betterA?'winner':''}" style="width:${wA}%"></div></div>
        </div>
        <div class="result-bar-item">
          <div class="result-bar-label"><span>${nameB}</span><span>${fmt(vB)}</span></div>
          <div class="result-bar"><div class="result-bar-fill ${!betterA?'winner':''}" style="width:${wB}%"></div></div>
        </div>
      </div>
    </div>`;
  }

  $('results-grid').innerHTML =
    metricCard('Time (ms)', a.timeMs, b.timeMs, maxT, v=>v.toFixed(2)+'ms') +
    metricCard('Comparisons', a.comparisons, b.comparisons, maxC, v=>formatNum(v)) +
    metricCard('Swaps', a.swaps, b.swaps, maxSw, v=>formatNum(v)) +
    metricCard('Memory (est.)', memA, memB, maxMem, v=>v+'B');

  // Report
  const faster = a.timeMs < b.timeMs ? nameA : nameB;
  const fewerComps = a.comparisons < b.comparisons ? nameA : nameB;
  const fewerSwaps = a.swaps < b.swaps ? nameA : nameB;
  $('results-report').innerHTML = `
    <div class="report-title">📋 Performance Summary Report</div>
    <div class="report-row"><span class="report-icon">⚡</span><span><b>Faster Algorithm:</b> ${faster} finished in ${Math.min(a.timeMs,b.timeMs).toFixed(2)}ms</span></div>
    <div class="report-row"><span class="report-icon">🔁</span><span><b>Fewer Comparisons:</b> ${fewerComps} with ${formatNum(Math.min(a.comparisons,b.comparisons))} comparisons</span></div>
    <div class="report-row"><span class="report-icon">↔️</span><span><b>Fewer Swaps:</b> ${fewerSwaps} with ${formatNum(Math.min(a.swaps,b.swaps))} swaps</span></div>
    <div class="report-row"><span class="report-icon">💡</span><span><b>Recommendation:</b> For this ${state.datasetType} dataset of size ${state.dataset.length}, <b>${faster}</b> is the better choice. ${buildRecommendation()}</span></div>`;
}

function buildRecommendation() {
  const tips = {
    bubble:'Consider Bubble Sort only for already-sorted or tiny arrays.',
    selection:'Selection Sort is good when writes are expensive.',
    insertion:'Insertion Sort shines on nearly-sorted or small data.',
    merge:'Merge Sort is ideal for stability and external sorting.',
    quick:'Quick Sort is the fastest general-purpose sort in practice.',
    heap:'Heap Sort guarantees O(n log n) without extra memory.',
    counting:'Counting Sort dominates for small-range integers.',
    radix:'Radix Sort beats comparison sorts for fixed-width integers.',
    bucket:'Bucket Sort is fastest for uniformly distributed floats.',
  };
  return tips[state.algoA] || '';
}

/* ──────────────────────────────────────────── COMPLEXITY EXPLORER ── */
let explorerSide = 'a';

function renderExplorer() {
  const key = explorerSide === 'a' ? state.algoA : state.algoB;
  if (!key) { $('explorer-content').innerHTML = '<p class="explorer-placeholder">Select an algorithm to explore.</p>'; return; }
  const info = ALGO_INFO[key];
  const meta = ALGO_META[key];
  $('explorer-content').innerHTML = `
  <div class="exp-grid">
    <div class="exp-section">
      <h4>Definition</h4><p>${info.def}</p>
      <h4 style="margin-top:1.5rem">Working Principle</h4><p>${info.principle}</p>
      <h4 style="margin-top:1.5rem">Advantages</h4>
      <ul>${info.advantages.map(a=>`<li>${a}</li>`).join('')}</ul>
      <h4 style="margin-top:1.5rem">Disadvantages</h4>
      <ul>${info.disadvantages.map(d=>`<li>${d}</li>`).join('')}</ul>
      <h4 style="margin-top:1.5rem">Best Use Cases</h4>
      <ul>${info.useCases.map(u=>`<li>${u}</li>`).join('')}</ul>
    </div>
    <div class="exp-section">
      <h4>Pseudo Code</h4>
      <div class="pseudo-code">${info.pseudo}</div>
      <h4 style="margin-top:1.5rem">Complexity Summary</h4>
      <table class="complexity-table">
        <thead><tr><th>Case</th><th>Time</th></tr></thead>
        <tbody>
          <tr><td>Best</td><td>${meta.best}</td></tr>
          <tr><td>Average</td><td>${meta.avg}</td></tr>
          <tr><td>Worst</td><td>${meta.worst}</td></tr>
          <tr><td>Space</td><td>${meta.space}</td></tr>
        </tbody>
      </table>
    </div>
  </div>`;
}

/* ──────────────────────────────────────────── BENCHMARKING ── */
const BENCH_SIZES = [10, 50, 100, 250, 500, 1000];

function runBenchmark() {
  if (!state.algoA || !state.algoB) { toast('Select both algorithms first.','error'); return; }
  const wrap = $('bench-progress-wrap');
  wrap.style.display = 'flex';
  const fill = $('bench-progress-fill');
  const lbl  = $('bench-progress-label');

  const resA = { times:[], comps:[], swaps:[] };
  const resB = { times:[], comps:[], swaps:[] };

  let done = 0;
  const total = BENCH_SIZES.length * 2;

  // Run synchronously in chunks to update UI
  function doNext(idx) {
    if (idx >= BENCH_SIZES.length) {
      fill.style.width = '100%'; lbl.textContent = '100%';
      renderBenchCharts(resA, resB);
      toast('Benchmark complete!','success');
      return;
    }
    const sz = BENCH_SIZES[idx];
    const data = generateDataset('random', sz);

    const rA = instantSort(state.algoA, data);
    resA.times.push(+rA.timeMs.toFixed(3));
    resA.comps.push(rA.comparisons);
    resA.swaps.push(rA.swaps);
    done++;

    const rB = instantSort(state.algoB, data);
    resB.times.push(+rB.timeMs.toFixed(3));
    resB.comps.push(rB.comparisons);
    resB.swaps.push(rB.swaps);
    done++;

    const pct = Math.round(done/total*100);
    fill.style.width = pct+'%'; lbl.textContent = pct+'%';

    setTimeout(() => doNext(idx+1), 10);
  }
  doNext(0);
}

function renderBenchCharts(resA, resB) {
  const labels = BENCH_SIZES.map(String);
  const nameA = ALGO_META[state.algoA]?.name || 'A';
  const nameB = ALGO_META[state.algoB]?.name || 'B';

  // Resize canvases
  ['bench-chart-time','bench-chart-comps','bench-chart-swaps'].forEach(id=>{
    const c = $(id); if(c){c.width=c.offsetWidth||400;}
  });

  drawBarChart('bench-chart-time',  resA.times, resB.times, labels, nameA, nameB);
  drawBarChart('bench-chart-comps', resA.comps, resB.comps, labels, nameA, nameB);
  drawBarChart('bench-chart-swaps', resA.swaps, resB.swaps, labels, nameA, nameB);

  state.benchResults = { resA, resB, labels };
}

/* ──────────────────────────────────────────── EXPORT ── */
function exportCSV() {
  if (!state.stats.a.comparisons && !state.stats.b.comparisons) { toast('Run a comparison first.','error'); return; }
  const rows = [
    ['Metric','Algorithm A','Algorithm B'],
    ['Algorithm', ALGO_META[state.algoA]?.name||'—', ALGO_META[state.algoB]?.name||'—'],
    ['Dataset Type', state.datasetType, state.datasetType],
    ['Dataset Size', state.dataset.length, state.dataset.length],
    ['Comparisons', state.stats.a.comparisons, state.stats.b.comparisons],
    ['Swaps', state.stats.a.swaps, state.stats.b.swaps],
    ['Time (ms)', state.stats.a.timeMs.toFixed(3), state.stats.b.timeMs.toFixed(3)],
    ['Best Case', ALGO_META[state.algoA]?.best||'—', ALGO_META[state.algoB]?.best||'—'],
    ['Avg Case', ALGO_META[state.algoA]?.avg||'—', ALGO_META[state.algoB]?.avg||'—'],
    ['Worst Case', ALGO_META[state.algoA]?.worst||'—', ALGO_META[state.algoB]?.worst||'—'],
    ['Space', ALGO_META[state.algoA]?.space||'—', ALGO_META[state.algoB]?.space||'—'],
  ];
  if (state.benchResults) {
    rows.push([]);
    rows.push(['Benchmark Results']);
    rows.push(['Size', 'Time A (ms)', 'Time B (ms)', 'Comps A', 'Comps B', 'Swaps A', 'Swaps B']);
    state.benchResults.labels.forEach((lbl,i) => {
      rows.push([lbl, state.benchResults.resA.times[i], state.benchResults.resB.times[i],
        state.benchResults.resA.comps[i], state.benchResults.resB.comps[i],
        state.benchResults.resA.swaps[i], state.benchResults.resB.swaps[i]]);
    });
  }
  const csv = rows.map(r=>r.join(',')).join('\n');
  downloadFile('saas-results.csv', 'text/csv', csv);
  toast('CSV downloaded.','success');
}

function exportJSON() {
  const data = {
    timestamp: new Date().toISOString(),
    algoA: { key: state.algoA, meta: ALGO_META[state.algoA], stats: state.stats.a },
    algoB: { key: state.algoB, meta: ALGO_META[state.algoB], stats: state.stats.b },
    dataset: { type: state.datasetType, size: state.dataset.length },
    benchmark: state.benchResults,
  };
  downloadFile('saas-report.json','application/json', JSON.stringify(data, null, 2));
  toast('JSON downloaded.','success');
}

function exportPDF() {
  const nameA = ALGO_META[state.algoA]?.name||'—';
  const nameB = ALGO_META[state.algoB]?.name||'—';
  const html = `<!DOCTYPE html><html><head><title>SAAS Report</title>
  <style>body{font-family:Arial;max-width:800px;margin:2rem auto;color:#111}
  h1{color:#4f8ef7}table{border-collapse:collapse;width:100%;margin:1rem 0}
  th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#f5f5f5}
  .winner{color:#22d3a5;font-weight:bold}</style></head><body>
  <h1>Sorting Algorithm Analysis Studio — Report</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>
  <h2>Comparison: ${nameA} vs ${nameB}</h2>
  <table><tr><th>Metric</th><th>${nameA}</th><th>${nameB}</th></tr>
  <tr><td>Dataset Type</td><td>${state.datasetType}</td><td>${state.datasetType}</td></tr>
  <tr><td>Dataset Size</td><td>${state.dataset.length}</td><td>${state.dataset.length}</td></tr>
  <tr><td>Comparisons</td><td>${state.stats.a.comparisons}</td><td>${state.stats.b.comparisons}</td></tr>
  <tr><td>Swaps</td><td>${state.stats.a.swaps}</td><td>${state.stats.b.swaps}</td></tr>
  <tr><td>Time (ms)</td><td>${state.stats.a.timeMs.toFixed(3)}</td><td>${state.stats.b.timeMs.toFixed(3)}</td></tr>
  <tr><td>Best Case</td><td>${ALGO_META[state.algoA]?.best||'—'}</td><td>${ALGO_META[state.algoB]?.best||'—'}</td></tr>
  <tr><td>Average Case</td><td>${ALGO_META[state.algoA]?.avg||'—'}</td><td>${ALGO_META[state.algoB]?.avg||'—'}</td></tr>
  <tr><td>Worst Case</td><td>${ALGO_META[state.algoA]?.worst||'—'}</td><td>${ALGO_META[state.algoB]?.worst||'—'}</td></tr>
  <tr><td>Space</td><td>${ALGO_META[state.algoA]?.space||'—'}</td><td>${ALGO_META[state.algoB]?.space||'—'}</td></tr>
  </table>
  <h3>Winner: <span class="winner">${state.stats.a.timeMs < state.stats.b.timeMs ? nameA : nameB}</span></h3>
  <p>${buildRecommendation()}</p>
  </body></html>`;
  const blob = new Blob([html], {type:'text/html'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = 'saas-report.html'; a.click();
  toast('Report downloaded (open in browser to print as PDF).','success');
}

function downloadFile(name, mime, content) {
  const blob = new Blob([content], {type: mime});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name; a.click();
}

/* ──────────────────────────────────────────── SOUND ── */
let audioCtx = null;
function playTick(freq) {
  if (!state.soundEnabled) return;
  if (!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.frequency.value = 200 + (freq/1000)*600;
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime+0.05);
  osc.start(); osc.stop(audioCtx.currentTime+0.05);
}

/* ──────────────────────────────────────────── INTERSECTION OBSERVER ── */
function setupScrollReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  $$('.section').forEach(s => io.observe(s));
}

/* ──────────────────────────────────────────── LOADING SCREEN ── */
function runLoader() {
  const bar   = $('loader-bar');
  const label = $('loader-label');
  const msgs  = ['Initialising engine…','Loading algorithms…','Preparing visualiser…','Setting up charts…','Ready!'];
  let p = 0;
  const interval = setInterval(() => {
    p += Math.random()*25 + 5;
    if (p > 100) p = 100;
    bar.style.width = p+'%';
    label.textContent = msgs[Math.floor(p/25)] || msgs[msgs.length-1];
    if (p >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        $('loading-screen').classList.add('hidden');
        initParticles();
        setupScrollReveal();
      }, 400);
    }
  }, 120);
}

/* ──────────────────────────────────────────── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  runLoader();

  /* Dataset type buttons */
  $$('.ds-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.ds-type-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      state.datasetType = btn.dataset.type;
      const custom = $('custom-input-row');
      custom.style.display = state.datasetType === 'custom' ? 'flex' : 'none';
    });
  });

 /* Size pills */
$$('.size-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    $$('.size-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    state.datasetSize = parseInt(pill.dataset.size);
    $('custom-size-input').value = '';
    showManualInputBoxes(state.datasetSize);
  });
});

/* Custom size number input */
$('custom-size-input').addEventListener('change', () => {
  const val = parseInt($('custom-size-input').value);
  if (val >= 2 && val <= 1000) {
    state.datasetSize = val;
    $$('.size-pill').forEach(p => p.classList.remove('active'));
    showManualInputBoxes(val);
  } else {
    toast('Enter a size between 2 and 1000.', 'error');
    $('custom-size-input').value = '';
  }
});

/* Build the manual input boxes for given size */
function showManualInputBoxes(size) {
  const row = $('manual-input-row');
  const container = $('manual-boxes');
  container.innerHTML = '';

  // Only show individual boxes for size <= 50, text area hint for larger
  if (size > 50) {
    row.style.display = 'none';
    $('custom-input-row').style.display = 'flex';
    $('custom-dataset-input').placeholder =
      `Enter ${size} comma-separated numbers, e.g. 12, 45, 7, ...`;
    return;
  }

  $('custom-input-row').style.display = 'none';
  $('manual-input-hint').textContent = `(${size} boxes)`;
  row.style.display = 'block';

  for (let i = 0; i < size; i++) {
    const input = document.createElement('input');
    input.type = 'number';
    input.className = 'manual-box';
    input.placeholder = (i + 1);          // shows position number as hint
    input.min = 1;
    input.dataset.index = i;

    // Highlight filled vs empty
    input.addEventListener('input', () => {
      input.classList.toggle('filled', input.value.trim() !== '');
      input.classList.toggle('empty', input.value.trim() === '');
    });

    // Press Enter or Tab auto-moves to next box
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const next = container.querySelector(`[data-index="${i + 1}"]`);
        if (next) next.focus();
        else $('btn-confirm-manual').focus();
      }
    });

    container.appendChild(input);
  }
}

/* Confirm manual values button */
$('btn-confirm-manual').addEventListener('click', () => {
  const inputs = $$('#manual-boxes .manual-box');
  const values = [];
  let hasEmpty = false;

  inputs.forEach((inp, i) => {
    const v = parseFloat(inp.value);
    if (inp.value.trim() === '' || isNaN(v)) {
      inp.classList.add('empty');
      hasEmpty = true;
    } else {
      values.push(v);
      inp.classList.add('filled');
      inp.classList.remove('empty');
    }
  });

  if (hasEmpty) {
    toast(`Fill all ${inputs.length} boxes before continuing.`, 'error');
    return;
  }

  state.dataset = values;
  state.datasetSize = values.length;
  $$('.size-pill').forEach(p => p.classList.remove('active'));
  renderArrayPreview();
  syncCanvases();
  updateDashboard();
  toast(`Loaded ${values.length} custom values ✓`, 'success');
});

  /* Generate */
  $('btn-generate').addEventListener('click', () => {
    if (state.datasetType === 'custom') {
      toast('Click "Parse" to use custom input, or switch type.','info');
      return;
    }
    state.dataset = generateDataset(state.datasetType, state.datasetSize);
    renderArrayPreview();
    updateDashboard();
    syncCanvases();
    toast(`Generated ${state.dataset.length} values (${state.datasetType}).`,'success');
  });

  /* Parse custom */
  $('btn-parse-custom').addEventListener('click', () => {
    const raw = $('custom-dataset-input').value;
    const parsed = raw.split(/[,\s]+/).map(Number).filter(n=>!isNaN(n)&&n>0);
    if (!parsed.length) { toast('No valid numbers found.','error'); return; }
    state.dataset = parsed;
    state.datasetSize = parsed.length;
    renderArrayPreview();
    updateDashboard();
    toast(`Parsed ${parsed.length} values.`,'success');
  });

  /* Algorithm selects */
  $('select-a').addEventListener('change', () => {
    state.algoA = $('select-a').value || null;
    validateSelects();
    setComplexityCard('a', state.algoA);
    $('viz-name-a').textContent = ALGO_META[state.algoA]?.name || 'Algorithm A';
    renderExplorer();
    updateDashboard();
  });
  $('select-b').addEventListener('change', () => {
    state.algoB = $('select-b').value || null;
    validateSelects();
    setComplexityCard('b', state.algoB);
    $('viz-name-b').textContent = ALGO_META[state.algoB]?.name || 'Algorithm B';
    renderExplorer();
    updateDashboard();
  });

  function validateSelects() {
    const warn = $('selector-warning');
    if (state.algoA && state.algoB && state.algoA === state.algoB) {
      warn.textContent = '⚠️ Please select two different algorithms.';
      state.algoB = null; $('select-b').value = '';
    } else { warn.textContent = ''; }
  }

  /* Visualisation controls */
  $('btn-play').addEventListener('click', () => {
    if (!state.algoA || !state.algoB) { toast('Select both algorithms.','error'); return; }
    if (!state.dataset.length) { toast('Generate a dataset first.','error'); return; }
    if (state.algoA === state.algoB) { toast('Select two different algorithms.','error'); return; }
    // scroll to viz
    $('section-viz').scrollIntoView({ behavior:'smooth' });
    setTimeout(() => runVisualisation(), 400);
  });

  $('btn-pause').addEventListener('click', () => {
    vizPaused = !vizPaused;
    $('btn-pause').textContent = vizPaused ? '▶ Resume' : '⏸ Pause';
    $('btn-step').disabled = !vizPaused;
  });

  $('btn-step').addEventListener('click', () => {
    if (vizPaused) vizStepFlag = true;
  });

  $('btn-reset').addEventListener('click', () => {
    vizRunning = false; vizPaused = false;
    state.stats.a = { comparisons:0, swaps:0, timeMs:0, startTime:0, history:[] };
    state.stats.b = { comparisons:0, swaps:0, timeMs:0, startTime:0, history:[] };
    ['live-comps-a','live-swaps-a','live-time-a','live-comps-b','live-swaps-b','live-time-b'].forEach(id => $(id).textContent = '0');
    ['prog-a','prog-b'].forEach(id => $(id).style.width='0%');
    ['pct-a','pct-b'].forEach(id => $(id).textContent='0%');
    $('btn-play').disabled = false; $('btn-pause').disabled = true; $('btn-step').disabled = true;
    $('btn-pause').textContent = '⏸ Pause';
    syncCanvases();
    updateStatus('Reset — ready.');
    $('section-results').style.display = 'none';
  });

  $('btn-new-dataset').addEventListener('click', () => {
    state.dataset = generateDataset(state.datasetType, state.datasetSize);
    renderArrayPreview(); syncCanvases();
    toast('New dataset generated.','success');
  });

  /* Speed */
  $$('.speed-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      $$('.speed-pill').forEach(p=>p.classList.remove('active'));
      pill.classList.add('active');
      state.speed = parseFloat(pill.dataset.speed);
    });
  });

  /* Explorer tabs */
  $$('.exp-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.exp-tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      explorerSide = tab.dataset.side;
      renderExplorer();
    });
  });

  /* Benchmark */
  $('btn-run-bench').addEventListener('click', runBenchmark);

  /* Start button on landing */
  $('btn-start').addEventListener('click', () => {
    $('section-dashboard').scrollIntoView({ behavior:'smooth' });
  });

  /* Nav theme */
  $('btn-theme').addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    $('btn-theme').textContent = document.body.classList.contains('light-theme') ? '☀️' : '🌙';
    toast('Theme toggled.','info');
  });

  $('btn-sound').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    $('btn-sound').textContent = state.soundEnabled ? '🔊' : '🔇';
    toast(`Sound ${state.soundEnabled?'enabled':'disabled'}.`,'info');
  });

  $('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(()=>{});
    else document.exitFullscreen();
  });

  $('btn-shortcuts').addEventListener('click', () => toggleModal(true));
  $('modal-close').addEventListener('click', () => toggleModal(false));
  $('modal-shortcuts').addEventListener('click', e => { if(e.target===$('modal-shortcuts')) toggleModal(false); });

  /* Export */
  $('btn-export-csv').addEventListener('click', exportCSV);
  $('btn-export-json').addEventListener('click', exportJSON);
  $('btn-export-pdf').addEventListener('click', exportPDF);

  /* Keyboard */
  document.addEventListener('keydown', e => {
    if (e.target.tagName==='INPUT') return;
    switch (e.key) {
      case ' ': e.preventDefault();
        if (vizRunning) { vizPaused=!vizPaused; $('btn-pause').textContent=vizPaused?'▶ Resume':'⏸ Pause'; $('btn-step').disabled=!vizPaused; }
        else $('btn-play').click();
        break;
      case 'r': case 'R': $('btn-reset').click(); break;
      case 'ArrowRight': if(vizPaused) vizStepFlag=true; break;
      case 'g': case 'G': $('btn-generate').click(); break;
      case 's': case 'S': $('btn-sound').click(); break;
      case 't': case 'T': $('btn-theme').click(); break;
      case 'f': case 'F': $('btn-fullscreen').click(); break;
      case '?': toggleModal(); break;
      case 'Escape': toggleModal(false); break;
    }
  });

  /* Window resize — redraw canvases */
  window.addEventListener('resize', () => {
    syncCanvases();
    // Redraw benchmark charts if they exist
    if (state.benchResults) {
      const { resA, resB, labels } = state.benchResults;
      setTimeout(() => renderBenchCharts(resA, resB), 100);
    }
  });

  // Initial draw
  syncCanvases();
});

function toggleModal(force) {
  const m = $('modal-shortcuts');
  const show = force !== undefined ? force : m.style.display === 'none';
  m.style.display = show ? 'flex' : 'none';
}

function renderArrayPreview() {
  const container = $('array-bars');
  container.innerHTML = '';
  const arr = state.dataset;
  if (!arr.length) return;
  const max = Math.max(...arr);
  arr.forEach(v => {
    const bar = document.createElement('div');
    bar.className = 'array-bar';
    bar.style.height = ((v/max)*100)+'%';
    container.appendChild(bar);
  });
}

function syncCanvases() {
  const canvasA = $('canvas-a'), canvasB = $('canvas-b');
  if (!canvasA || !canvasB) return;
  resizeCanvas(canvasA); resizeCanvas(canvasB);
  if (state.dataset.length) {
    drawBars(canvasA, state.dataset, [], [], [], -1);
    drawBars(canvasB, state.dataset, [], [], [], -1);
  }
}
