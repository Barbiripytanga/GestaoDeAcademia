package model;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class Mensalidade {

    private int id;
    private Aluno aluno;
    private double valor;
    private LocalDate vencimento;
    private boolean paga;

    public Mensalidade(int id, Aluno aluno, double valor, LocalDate vencimento) {
        this.id = id;
        this.aluno = aluno;
        this.valor = valor;
        this.vencimento = vencimento;
        this.paga = false;
    }

    public int getId() {
        return id;
    }

    public Aluno getAluno() {
        return aluno;
    }

    public double getValor() {
        return valor;
    }

    public LocalDate getVencimento() {
        return vencimento;
    }

    public boolean isPaga() {
        return paga;
    }

    public void setPaga(boolean paga) {
        this.paga = paga;
    }

    public boolean estaAtrasada(LocalDate hoje) {
        return !paga && vencimento.isBefore(hoje);
    }

    public long diasDeAtraso(LocalDate hoje) {
        if (!estaAtrasada(hoje)) {
            return 0;
        }
        return ChronoUnit.DAYS.between(vencimento, hoje);
    }
}
