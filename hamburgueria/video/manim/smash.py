"""Chapa 47 - "Por que smash?" explicado com Manim.

Render (1280x720, 30fps):
  manim -qm --fps 30 -r 1280,720 smash.py PorQueSmash
"""
from manim import *

MARROM = "#1E0F08"
MOSTARDA = "#FFB81C"
KETCHUP = "#E5341D"
CREME = "#FFF1D6"
CARNE = "#8A4A2A"
CROSTA = "#3A1A0A"
ACO = "#3B3430"

DISPLAY = "Bowlby One"
BODY = "Familjen Grotesk"


def t(txt, size=28, color=CREME, font=BODY, **kw):
    return Text(txt, font=font, font_size=size, color=color, **kw)


class PorQueSmash(Scene):
    def construct(self):
        self.camera.background_color = MARROM

        # chapa
        chapa = RoundedRectangle(width=12.4, height=0.55, corner_radius=0.12,
                                 fill_color=ACO, fill_opacity=1, stroke_width=0)
        chapa.move_to(DOWN * 2.2)
        brilho = Line(chapa.get_corner(UL) + RIGHT * 0.2, chapa.get_corner(UR) + LEFT * 0.2,
                      stroke_color=MOSTARDA, stroke_width=3, stroke_opacity=0.5)
        temp = t("chapa a 230 °C", 22, MOSTARDA).next_to(chapa, DOWN, buff=0.22).align_to(chapa, RIGHT)
        titulo = t("Por que smash?", 54, MOSTARDA, DISPLAY).to_corner(UL, buff=0.6)

        self.play(FadeIn(chapa, shift=UP * 0.3), Create(brilho), run_time=0.8)
        self.play(Write(titulo), FadeIn(temp), run_time=1.0)

        # bola de 90 g
        top = chapa.get_top()
        bola = Circle(radius=1.35, fill_color=CARNE, fill_opacity=1, stroke_width=0)
        bola.move_to(top + UP * 1.35)
        contato = Line(top + LEFT * 0.42, top + RIGHT * 0.42, stroke_color=KETCHUP, stroke_width=10)
        lb_bola = t("bola de 90 g", 30).next_to(bola, LEFT, buff=0.8)
        self.play(GrowFromCenter(bola), FadeIn(lb_bola, shift=RIGHT * 0.2), run_time=0.9)
        self.play(Create(contato), run_time=0.5)

        valor = ValueTracker(7)
        painel = always_redraw(lambda: VGroup(
            t(f"≈{int(round(valor.get_value()))}", 64, KETCHUP, DISPLAY),
            t("cm² tocando a chapa", 26),
        ).arrange(RIGHT, buff=0.25, aligned_edge=DOWN).next_to(titulo, DOWN, buff=0.45).align_to(titulo, LEFT))
        self.play(FadeIn(painel, shift=DOWN * 0.2), run_time=0.6)
        self.wait(0.6)

        # espatula desce
        lamina = RoundedRectangle(width=4.6, height=0.22, corner_radius=0.06,
                                  fill_color="#C9C3BC", fill_opacity=1, stroke_width=0)
        cabo = RoundedRectangle(width=0.5, height=1.6, corner_radius=0.18,
                                fill_color=KETCHUP, fill_opacity=1, stroke_width=0)
        cabo.next_to(lamina, UP, buff=0)
        espatula = VGroup(lamina, cabo).move_to(bola.get_top() + UP * 1.6)
        self.play(FadeIn(espatula, shift=DOWN * 0.5), FadeOut(lb_bola), run_time=0.5)

        disco = RoundedRectangle(width=7.2, height=0.42, corner_radius=0.2,
                                 fill_color=CARNE, fill_opacity=1, stroke_width=0)
        disco.move_to(top + UP * 0.21)
        contato_largo = Line(disco.get_corner(DL) + RIGHT * 0.15, disco.get_corner(DR) + LEFT * 0.15,
                             stroke_color=KETCHUP, stroke_width=10).shift(DOWN * 0.0)
        self.play(
            espatula.animate.move_to(disco.get_top() + UP * 0.11 + UP * (cabo.height / 2)).shift(DOWN * cabo.height / 2),
            Transform(bola, disco),
            Transform(contato, contato_largo),
            valor.animate.set_value(90),
            run_time=1.1, rate_func=rush_into,
        )
        self.play(espatula.animate.shift(UP * 0.18), run_time=0.12, rate_func=there_and_back)
        self.play(FadeOut(espatula, shift=UP * 1.2), run_time=0.5)

        # crosta: borda inferior escurece
        crosta = RoundedRectangle(width=7.2, height=0.16, corner_radius=0.07,
                                  fill_color=CROSTA, fill_opacity=1, stroke_width=0)
        crosta.align_to(disco, DOWN).move_to(disco.get_bottom() + UP * 0.08)
        respingos = VGroup(*[
            Dot(radius=0.045, color=MOSTARDA).move_to(disco.get_bottom() + RIGHT * x + UP * 0.1)
            for x in [-3.3, -2.4, -1.2, 0.3, 1.5, 2.6, 3.4]
        ])
        self.play(FadeIn(crosta), run_time=0.6)
        self.play(
            LaggedStart(*[d.animate.shift(UP * (0.8 + 0.35 * (i % 3)) + RIGHT * (0.25 * ((i % 2) * 2 - 1))).set_opacity(0)
                          for i, d in enumerate(respingos)], lag_ratio=0.08),
            run_time=0.9,
        )

        vezes = t("≈ 13× mais área", 48, MOSTARDA, DISPLAY)
        expl = t("mais contato com a chapa = mais crosta dourada", 28)
        nota = t("A reação de Maillard, que cria a crosta, ganha força acima de ~140 °C.", 22, CREME)
        bloco = VGroup(vezes, expl, nota).arrange(DOWN, aligned_edge=LEFT, buff=0.22)
        bloco.next_to(titulo, DOWN, buff=1.75).align_to(titulo, LEFT)
        self.play(FadeIn(vezes, shift=UP * 0.2), run_time=0.6)
        self.play(FadeIn(expl, shift=UP * 0.2), run_time=0.5)
        self.play(FadeIn(nota), run_time=0.5)
        rodape = t("valores aproximados: 90 g de carne, disco de 1 cm de espessura", 18, CREME).set_opacity(0.6)
        rodape.to_corner(DL, buff=0.35)
        self.play(FadeIn(rodape), run_time=0.4)
        self.wait(2.2)

        # assinatura
        tudo = Group(*self.mobjects)
        marca = t("CHAPA 47", 96, MOSTARDA, DISPLAY)
        sub = t("smash burger de rua", 28)
        fim = VGroup(marca, sub).arrange(DOWN, buff=0.3)
        self.play(FadeOut(tudo, shift=DOWN * 0.3), run_time=0.6)
        self.play(FadeIn(marca, scale=1.15), FadeIn(sub, shift=UP * 0.2), run_time=0.8)
        self.wait(1.4)
