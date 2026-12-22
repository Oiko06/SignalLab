# SignalLab

[Launch SignalLab](https://oiko06.github.io/SignalLab/) · [Report a problem](https://github.com/Oiko06/SignalLab/issues)

![DSP tests](https://github.com/Oiko06/SignalLab/actions/workflows/tests.yml/badge.svg)

An offline, bilingual lab for exploring aliasing and QPSK bit errors. Open **index.html** in a browser. Switch between English and Greek without losing the experiment settings. No dependencies or network requests.

## Experiment 1 · Why does a 960 Hz tone appear at 64 Hz?

![A 64 Hz tone with noise and the corresponding FFT peak](fft.png)

Set noise to zero. Compare 64 Hz and 960 Hz at a fixed sample rate of 1024 Hz. The samples change sign but the amplitude spectrum stays the same. At 512 Hz the zero-phase sine is sampled at its zero crossings.

The upper trace shows the first 125 ms. The lower trace uses all 1024 samples with a rectangular window and a one-sided amplitude normalization. CSV columns 1–2 hold time and samples. Columns 3–4 hold the 513 frequency bins and amplitudes independently.

## Experiment 2 · QPSK over AWGN

![QPSK constellation and measured bit error rate across 17 noise levels](qpsk.png)

Compare 0 and 8 dB. The simulation cycles through the four unit-energy symbols with independent sign decisions on I and Q. Each axis receives Gaussian noise with standard deviation 0.5 × 10^(−Eb/N₀[dB]/20). The fixed seed keeps comparisons reproducible. The plot displays the first 2048 received symbols within the axis limits. The bit error rate uses all 8192 symbols per point.

Export CSV for the full sweep from −4 to 12 dB. The first two columns retain Eb/N₀ in dB and BER. The remaining columns give the error count, bit count and two-sided 95% Wilson score limits as fractions. The display uses percentages.

Try 12 dB. With zero errors in 16,384 bits the observed BER is 0%, but the upper limit is about 0.02344%. Each interval estimates uncertainty for one noise level assuming independent bit decisions. The sweep reuses the same noise seed across levels, so the 17 rows are correlated.

## Compare with GNU Octave or MATLAB

Export the waveform CSV and run this in the download directory. Both peak frequencies should agree for a single tone above the noise floor.

```matlab
data = dlmread('spectrum.csv', ',', 1, 0);
x = data(:,2);
N = length(x);
amplitude = abs(fft(x)) / N;
amplitude = amplitude(1:N/2+1);
amplitude(2:end-1) = 2 * amplitude(2:end-1);
[~, k] = max(amplitude);
disp([k-1, max(abs(amplitude-data(1:N/2+1,4)))])
```

The output shows the peak frequency in Hz and maximum absolute amplitude difference. The frequency index equals Hz because the record is exactly one second long.

## Development

Run `node test.cjs` with Node.js 20+ to check sinusoid amplitude, aliasing, DC, the Nyquist bin and three reference BER values. When reporting a discrepancy, include the mode, parameter values and expected output.

MIT license. Developed with AI assistance.
