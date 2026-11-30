package estrutura;

import model.Mensalidade;

public class NoMensalidade {

    private Mensalidade mensalidade;
    private NoMensalidade proximo;

    public NoMensalidade(Mensalidade mensalidade) {
        this.mensalidade = mensalidade;
        this.proximo = null;
    }

    public Mensalidade getMensalidade() {
        return mensalidade;
    }

    public NoMensalidade getProximo() {
        return proximo;
    }

    public void setProximo(NoMensalidade proximo) {
        this.proximo = proximo;
    }
}
