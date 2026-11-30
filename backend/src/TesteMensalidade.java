import estrutura.ListaMensalidades;
import estrutura.NoMensalidade;
import model.Aluno;
import model.Mensalidade;
import service.MensalidadeService;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;

public class TesteMensalidade {

    private static int falhas = 0;

    public static void main(String[] args) {

        LocalDate hoje = LocalDate.of(2026, 12, 1);
        Clock relogio = Clock.fixed(
                hoje.atStartOfDay(ZoneId.of("America/Sao_Paulo")).toInstant(),
                ZoneId.of("America/Sao_Paulo"));

        MensalidadeService service = new MensalidadeService(relogio);

        Aluno maria = new Aluno(1, "Maria", "111", "9999", "Mensal", true);
        Aluno joao = new Aluno(2, "Joao", "222", "8888", "Mensal", true);
        Aluno ana = new Aluno(3, "Ana", "333", "7777", "Mensal", true);
        Aluno pedro = new Aluno(4, "Pedro", "444", "6666", "Mensal", true);
        Aluno lia = new Aluno(5, "Lia", "555", "5555", "Mensal", true);

        Mensalidade padrao = service.gerarMensalidade(lia);
        verificar("T01 vencimento padrao em 1 mes", padrao.getVencimento().equals(LocalDate.of(2027, 1, 1)));
        verificar("T02 nasce nao paga", !padrao.isPaga());
        verificar("T03 valor padrao", padrao.getValor() == 99.90);
        verificar("T04 nao esta atrasada", !padrao.estaAtrasada(hoje));

        Mensalidade novembro20 = service.gerarMensalidade(maria, 120.00, LocalDate.of(2026, 11, 20));
        Mensalidade outubro05 = service.gerarMensalidade(joao, 99.90, LocalDate.of(2026, 10, 5));
        Mensalidade novembro28 = service.gerarMensalidade(ana, 150.50, LocalDate.of(2026, 11, 28));
        service.gerarMensalidade(pedro, 99.90, LocalDate.of(2026, 12, 1));

        verificar("T05 aluno nulo", service.gerarMensalidade(null) == null);
        verificar("T06 valor invalido", service.gerarMensalidade(maria, 0, LocalDate.of(2026, 11, 1)) == null);

        ListaMensalidades atrasadas = service.listarAtrasadas();
        verificar("T07 apenas 3 em atraso", atrasadas.getTamanho() == 3);

        NoMensalidade no = atrasadas.getInicio();
        verificar("T08 mais antiga primeiro", no.getMensalidade() == outubro05);
        verificar("T09 segunda", no.getProximo().getMensalidade() == novembro20);
        verificar("T10 mais recente por ultimo", no.getProximo().getProximo().getMensalidade() == novembro28);

        verificar("T11 dias de atraso 57", outubro05.diasDeAtraso(hoje) == 57);
        verificar("T12 dias de atraso 11", novembro20.diasDeAtraso(hoje) == 11);
        verificar("T13 dias de atraso 3", novembro28.diasDeAtraso(hoje) == 3);
        verificar("T14 vence hoje nao conta como atraso", !atrasadas.getInicio().getMensalidade().estaAtrasada(LocalDate.of(2026, 10, 5)));

        verificar("T15 pagamento registrado", service.registrarPagamento(novembro20.getId()));
        verificar("T16 marcada como paga", novembro20.isPaga());

        ListaMensalidades depois = service.listarAtrasadas();
        verificar("T17 pagamento tira da lista", depois.getTamanho() == 2 && depois.buscarPorId(novembro20.getId()) == null);
        verificar("T18 ordem mantida apos pagamento",
                depois.getInicio().getMensalidade() == outubro05
                        && depois.getInicio().getProximo().getMensalidade() == novembro28);

        verificar("T19 pagar de novo falha", !service.registrarPagamento(novembro20.getId()));
        verificar("T20 id inexistente", !service.registrarPagamento(999));

        service.registrarPagamento(outubro05.getId());
        service.registrarPagamento(novembro28.getId());
        verificar("T21 lista vazia sem atrasos", service.listarAtrasadas().estaVazia());

        System.out.println(falhas == 0 ? "\nTodos os testes passaram." : "\n" + falhas + " teste(s) falharam.");
        System.exit(falhas == 0 ? 0 : 1);
    }

    private static void verificar(String nome, boolean condicao) {
        if (!condicao) {
            falhas++;
        }
        System.out.println((condicao ? "PASSOU  " : "FALHOU  ") + nome);
    }
}
