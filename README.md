# Shekhar Chaudhary — AI Engineer

Single-page portfolio inspired by [TypeSafe AI](https://typesafe.ai/). The bio is based on [Shekhar’s profile](https://github.com/shekharchaudhary) and [AI Evaluation Lab](https://github.com/shekharchaudhary/ai-evaluation-lab).

Open `index.html` directly or run `python3 -m http.server 8000` and visit http://localhost:8000. No build or external services are required.

- Edit the introduction, bio, and links in `index.html`.
- Layout, typography, and responsive styles are in `style.css`.
- `site.js` displays Pacific time.
- `sculpture.js` draws three interactive particle sculptures and a fourth holographic portrait from the light samples in `portrait.js`. Move the pointer horizontally across half the portrait canvas to orbit the loose particles and lighting 360 degrees. The portrait itself tilts gently to keep the face visible from every angle. In About Me, sculptures rotate and advance every six seconds. Hover to pause autoplay and move the pointer to spin the sculpture. Automatic and manual changes use a holographic particle reveal. Reduced motion disables autoplay.
- Geist and IBM Plex Mono are self-hosted. Their licenses are included in `fonts/`.
- `waterfall.js` animates the default text artwork. Edit `terms` to change the text. The homepage waterfall starts paused. Use its play button to start the animation.
- `vendor/pretext.js` bundles prepareWithSegments and layoutWithLines from @chenglou/pretext 1.0.0 for offline use. Its license is included in vendor/.

## Interactive lessons

The third section (`#learn`) is rendered by `lessons.js` and styled in `lessons.css`. Each entry in `lessons` provides a title, examples, source, note and a function returning steps. Each step contains a short button label, heading, beginner explanation, technical detail and SVG diagram. The examples are local simulations. No inference service or API key is required.

The AI Evals lesson uses [AI Evaluation Lab experiment 001](https://github.com/shekharchaudhary/ai-evaluation-lab/tree/main/experiments/001-judge-position-bias). It adapts cases pb-009 and pb-010 and shows the recorded first-position control across 12 pairs. The percentages describe that control only.

The Guardrails lesson simulates a refund request with fictional customer data. Switch between Pending and Approved to see how the same draft leads to different replies.

The Agent Harness lesson follows a meeting request through a simulated calendar search, a planning loop and an approval check. Switch between Approve and Decline to compare outcomes.

The RAG lesson searches a local keyword index of three paraphrased GitHub Docs passages. Browser and Git push use the same 40 MiB file and generate a fixed response from the retrieved limit.

The Embeddings lesson compares Login and Delivery searches against three help articles. The 2D vectors are illustrative. The browser calculates and ranks Euclidean distances locally.

The Inference lesson fits a small multinomial naive Bayes classifier on six labeled restaurant reviews in the browser. The Loved and Hated examples reuse the same word counts.

The Distillation lesson uses simulated teacher probabilities and trains a one-weight student locally on two restaurant reviews. The pizza examples test generalization and a failure on negation.

The Quantization lesson converts illustrative float32 review weights into signed four-bit codes locally and compares decisions at a fixed cutoff.

The KV diagrams count new key–value pairs for one head. LoRA illustrates an 8 × 8 matrix with a rank-2 update. Speculative decoding compares greedy guesses with a scripted target. RLHF lets the visitor compare preferences with a fictional reviewer. These examples run locally and do not train or call a live language model.

On the final step, Next lesson opens the following topic. Playback stops at the end of each lesson.
