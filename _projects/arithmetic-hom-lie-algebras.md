---
layout: "programme"
presentation: catalogue
title: "Hom–Lie algebras and arithmetic analogues"
gallery_title: "Arithmetic Hom–Lie algebras"
order: 10
plate: "kummer"
jackson:
  plate: "jackson"
  alt: "A moving secant on the parabola approaches the tangent at (1, 1)."
  caption: "As $q$ approaches $1$, the slope $1+q$ of the secant tends to $2$, the slope of the tangent at $(1,1)$."
caption: "On a circle of twelve roots, a step of five takes us through all twelve. A step of six sends us back and forth between two opposite roots."
description: "Papers on Hom–Lie algebras, their arithmetic analogues, and related Hom and BiHom structures."
papers_heading: "Papers"
numbered_papers: true
papers:
  - Zhu2026Larsson
  - SunZhangZhu2026HomLieClassification
  - Zhu2026Deformations
  - SunWangZhangZhu2025Sweedler
  - SunWangZhu2025Matrices
  - GaiLiSunWangZhu2025Toda
---

{% comment %}
I like to start with a secant to a parabola. In a first course in calculus we let the two points come together to find the tangent. To see where the twist in a Hom–Lie algebra comes from, it helps to keep them apart for a little longer.

<div class="study-example" markdown="block">
<div class="example-text" markdown="block">

Take two points on the graph of $f$, one at $t$ and the other at $qt$. The slope of the line through them is the Jackson $q$‑derivative

$$D_q f(t)=\frac{f(qt)-f(t)}{qt-t}.$$

Now try this with a product $fg$. The usual two terms are still there, but in the second one we evaluate $f$ at $qt$ rather than at $t$:

$$D_q(fg)(t)=(D_q f)(t)\,g(t)+f(qt)\,(D_q g)(t).$$

</div>

{% include programmes/figure.liquid topic=page.jackson %}

</div>

The link with Lie algebras is easiest to see in the Witt algebra. Its elements are vector fields $f(t)\,\mathrm d/\mathrm dt$, with $f$ a Laurent polynomial. When we take the commutator of two such operators, the second derivatives cancel and the product rule tells us exactly which vector field remains.

Several $q$‑deformations of the Witt and Virasoro algebras had appeared in mathematical physics. To understand what they had in common, [Hartwig, Larsson, and Silvestrov](https://arxiv.org/pdf/math/0408064#page=3) studied a general form of the product rule above. In place of the substitution $f(t)\mapsto f(qt)$ they allowed any algebra endomorphism $\sigma$. A linear map $D$ satisfying $D(fg)=D(f)g+\sigma(f)D(g)$ is called a *$\sigma$‑derivation*.

In their $q$‑analogue of the Witt algebra, the twist turns up again in the Jacobi identity. This is the idea behind a *Hom–Lie algebra*. We have a skew-symmetric bilinear bracket and a linear map $\alpha$, related by

$$\sum_{\mathrm{cyc}} [\alpha(x),[y,z]]=0.$$

With $\alpha$ equal to the identity, this is just the usual Jacobi identity.

## A half-turn on a Kummer cover

[Larsson recalls](https://arxiv.org/pdf/1307.0674#page=3) that the connection with arithmetic first struck him in 2008, while he was teaching number theory. There is a neat example right at hand: for any Galois automorphism $\sigma$, the map $\mathrm{id}-\sigma$ is a $\sigma$‑derivation.

<div class="study-example study-example-reverse" markdown="block">
<div class="example-text" markdown="block">

Consider the Kummer cover $z^n=B$, where $B\ne 0$ and the ground field contains a primitive $n$th root of unity. Over the complex numbers we can picture the roots as the vertices of a regular $n$‑gon. The substitution $z\mapsto qz$ from the Jackson derivative is now a rotation of the polygon whenever $q^n=1$.

Larsson associated a Kummer–Witt Hom–Lie algebra to each rotation. His [calculation for a square](https://arxiv.org/pdf/1401.7777#page=27) is particularly telling. A quarter-turn gives a perfect algebra: the brackets span the whole algebra. With a half-turn, the brackets all commute with one another.

</div>

{% include programmes/figure.liquid topic=page %}

</div>

The half-turn thus gives a solvable algebra. [Larsson conjectured](https://arxiv.org/pdf/1401.7777#page=28) that one could find a solvable example whenever $n$ is composite. I left out the identity rotation, which always gives an abelian algebra.

I found that the half-turn is the only non-trivial rotation that works. For $q=-1$ the derived algebra is non-zero and abelian, whereas every rotation of order at least three gives a perfect algebra&nbsp;{% include programmes/citation.liquid key="Zhu2026Larsson" %}.

A half-turn preserves a regular $n$‑gon precisely when $n$ is even. Try it with nine equally spaced points on a circle. Each point lands halfway along the arc between two of the others. So $n=9$, the first odd composite degree, already gives a counterexample.

## Twists of simple Lie algebras

In the examples so far, changing the twist also changed the bracket. We can equally well start with a Lie algebra, keep its bracket and see how much freedom we have in choosing $\alpha$. Any scalar multiple of the identity will do, simply because the scalar factors out of the Jacobi identity.

For most finite-dimensional simple Lie algebras, that is all we can do. Jiacheng Sun, Chi Zhang, and I proved [Makhlouf and Zusmanovich’s conjecture](https://arxiv.org/pdf/1805.00187#page=5) that the only exceptions are $\mathfrak{sl}_2$ and, in positive characteristic, the Zassenhaus algebras. Here we work over an algebraically closed field of characteristic different from $2$ and $3$.

The exceptions look rather different. For $\mathfrak{sl}_2$ there is a six-dimensional space of twists. For a Zassenhaus algebra, each twist is multiplication by an element of the underlying divided power algebra, and every such element gives a twist&nbsp;{% include programmes/citation.liquid key="SunZhangZhu2026HomLieClassification" %}.

For $\mathfrak{sl}_2$, something curious happens when we let the bracket vary as well. Working over a field $K$ of characteristic zero, [Makhlouf and Silvestrov](https://arxiv.org/pdf/0712.3130#page=13) considered infinitesimal deformations in which both the bracket and the twist vary linearly with $t$. They only required the Hom–Jacobi identity to hold modulo $t^2$. Yet in one family of examples the new brackets satisfied the *ordinary* Jacobi identity for every value of $t$.

In these examples the twist was $\mathrm{id}+t\alpha_1$, with $\alpha_1$ itself satisfying the Hom–Jacobi identity for the original bracket. I proved their conjecture that this condition suffices for the deformed bracket to satisfy the ordinary Jacobi identity over $K[t]$&nbsp;{% include programmes/citation.liquid key="Zhu2026Deformations" %}.

## Beyond Lie algebras

One familiar way to get a Lie bracket is to take the commutator $[x,y]=xy-yx$ in an associative algebra. [Makhlouf and Silvestrov](https://arxiv.org/pdf/math/0609501#page=6) showed that the same construction works for Hom–Lie algebras. All we need to do is replace associativity by $\alpha(x)(yz)=(xy)\alpha(z)$. An algebra with this property is called *Hom-associative*.

If $A$ is a finite-dimensional Hom-associative algebra, transposing its multiplication gives a comultiplication on $A^\ast$. In infinite dimensions we run into a difficulty. We want the transpose to take values in $A^\ast\otimes A^\ast$, but it takes values in the larger space $(A\otimes A)^\ast$.

The way round this is to keep only the linear functionals that factor through a finite-dimensional quotient algebra of $A$. These form the *Sweedler dual* $A^\circ$. My coauthors and I showed that the transpose restricts to a comultiplication on $A^\circ$. We also obtained a similar result for Hom-modules&nbsp;{% include programmes/citation.liquid key="SunWangZhangZhu2025Sweedler" %}.

In the identity above, the same map $\alpha$ acts on the first and last factors. Allow two commuting maps instead, one at each end, and we arrive at [BiHom-associativity](https://arxiv.org/pdf/1505.00469#page=2). For graded matrix BiHom-algebras, we found a way to group the degrees that occur in the grading into classes. Each class gives rise to a canonical graded ideal&nbsp;{% include programmes/citation.liquid key="SunWangZhu2025Matrices" %}.

In the classical Toda lattice the Lax matrix changes with time, but its eigenvalues stay fixed. We found that this can fail if we replace the commutator in the Lax equation by a BiHom–Lie bracket. You can already see it in a $2\times 2$ example: the trace varies with time, and the trace is the sum of the two eigenvalues&nbsp;{% include programmes/citation.liquid key="GaiLiSunWangZhu2025Toda" %}.

*Remark.* I’m happy to leave things here for now. I’m not sure yet which problem I’d like to take up next in this area.
{: #remark }
{% endcomment %}
