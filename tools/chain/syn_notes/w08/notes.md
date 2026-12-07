# w08 notes — Lesson 8, the same contract in a real renderer (Blender 5.2.2 LTS, executed)

STATUS: DONE. Page, oracle, private engine, data, builder, Blender scripts, README, engine test, exit baton S08-09 (set through sync_batons.py). Validator: OK; layout QA clean.

## The argument chain (what the page derives, in order)
* **Entry (S07-08, Lesson 7's).** The contract was settled in a renderer we wrote; a production pipeline uses one we did not. How do we make a renderer we did not write obey it?
  Felt: the same 24 scene descriptions built in Blender with every setting at its default (camera posed, buffer read top row first: the two things a glance fixes) differ from the Street's frames by
  7.2 % of full scale on average, 33 % at the 99th percentile; 68 % of the pixels by more than 1 %; trained on 1,600 such frames the fixed detector misses 64.9 % (46.8 % for the Street's renderer).
* **The move (one idea).** A renderer obeys a contract only where each clause is set explicitly and then tested against a scene whose answer is known in closed form. Defaults are someone else's contract.
  Three decisions make the tests possible: radiance, not pictures (float EXR); emission shading with the Street's own radiance formula (only conventions differ, not lighting models); masks by construction (holdout alpha = visible, alone = silhouette).
* **Alternatives ruled out.** (a) a picture metric (road 1: a team that stops under 1 % mean error leaves three failing clauses unset); (b) the exam as the finder (road 2: 4 of the 8 gradable failures move it by under its 1.0-point seed range).
* **Evidence.** 12 analytic scenes (tools/syn_blender/render_suite.py), each run at the default and set; closed forms re-derived by the oracle with its own code; the whole suite and two frames re-run in Blender by the oracle (bit-identical).
* **Price.** 1,600 Blender frames x 3 seeds vs the Street-rendered cell: 46.5 vs 46.8 %. One clause at its default at a time (1 seed): lens +28.3, rows +6.0, shape origin +2.3, shift +1.5, output +0.5, masks +0.5, filter +0.3, flat normals 0.0, denoiser -0.1; all of them 64.9 (+18.8: less than the lens alone, the prices do not add).
* **Exit (demonstrated).** The suite tests the renderer, not the data path. One worker writes a share of the frames bottom row first (image and mask together): 5 % -> exam +0.0 points, 25 % -> +1.7 (seed range 1.0). Baton: how do we know, automatically and every time, that the data is the data we meant and the exam is not scoring the data against itself?

## Measured facts that differ from the spec / expectations
* k of m = 9 of 12 (axes, rows, lens, shift, shapes, output, filter, sampler, masks fail; pixel centres, depth, units hold).
* The default pixel filter is Blackman-Harris whose window spans TWICE the width asked (3 px for 1.5): sigma 0.416 px measured and by integration (0.416); box 0.288 (BOX ignores its width). Extra sigma 0.30 px.
* The Street's own 2x2 pixel is 0.27 % from the area integral; Blender at 64 samples is 0.035 % (the production renderer is the more accurate one).
* The world importance map costs 14x per frame (a node-driven sky) and changes no pixel (max difference 0 over six scenes); it is a cost, not a convention.
* The denoiser is the quiet default that moves pixels (3.2 % beside an edge) and makes a 1,600-frame batch 4.8x slower; adaptive sampling alone changes nothing. Default settings are reproducible on this machine (same twice identical).
* EEVEE: no Object Index; filter_size 1.5 leaks like Cycles' default (0.123 / 0.040 / 0).
* Z is axis depth (0.19 % from the ground-plane law); Mist follows the range; nothing hit reads Z = 1e10, Mist = 1 (the Street's depth/range read 0).
* The whole-frame error is not monotone in the number of clauses set (the path: 4.4 -> 7.8 -> 7.3 -> 7.5 -> 4.1 -> 4.1 -> 0.47 -> 0.089 -> 0.058 -> 0.036 ...).
* The samples-against-error curve needs a reference with its OWN seed (the same seed makes the N-sample render a prefix of the reference and flatters the error).

## How to rebuild
tools/syn_blender/README.md has every command. Big arrays (736 MB) live in w08/cache (git-ignored by w08/.gitignore); everything the page needs is in all_lessons/synthetic_vision_new/l08_data.js.
Oracle: node tools/chain/verify/syn_08_the_contract_in_a_real_renderer.js (about 1 minute; re-runs Blender when installed; L08_NO_BLENDER=1 skips that).
fill_page.py rewrites every data-n span from the oracle's facts (keeps the decimals the page shows).
