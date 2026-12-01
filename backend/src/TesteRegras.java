import model.Aluno;
import model.Exercicio;
import model.Mensalidade;
import service.AlunoService;
import service.MensalidadeService;
import service.PresencaService;

import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;

// Testes das regras: CPF repetido, inativar, dia da semana, mensalidade duplicada e aviso de atraso.
public class TesteRegras {

    private static int falhas = 0;

    public static void main(String[] args) {

        // Data fixa para os testes não dependerem do relógio do computador.
        LocalDate hoje = LocalDate.of(2026, 12, 1);
        Clock relogio = Clock.fixed(
                hoje.atStartOfDay(ZoneId.of("America/Sao_Paulo")).toInstant(),
                ZoneId.of("America/Sao_Paulo"));

        AlunoService alunos = new AlunoService();
        MensalidadeService mensalidades = new MensalidadeService(relogio);
        PresencaService presencas = new PresencaService(alunos, mensalidades);

        Aluno ana = new Aluno(1, "Ana Souza", "111", "9999", "Mensal", true);
        Aluno bruno = new Aluno(2, "Bruno Lima", "222", "8888", "Mensal", true);

        // --- Matricular
        verificar("R01 matricula aluno valido", alunos.matricular(ana));
        verificar("R02 recusa CPF repetido",
                !alunos.matricular(new Aluno(3, "Outra", "111", "7777", "Mensal", true)));
        verificar("R03 recusa campo vazio",
                !alunos.matricular(new Aluno(4, "", "333", "7777", "Mensal", true)));
        alunos.matricular(bruno);

        // --- Ficha de treino: dia da semana
        Exercicio valido = new Exercicio("Agachamento", 3, 12, "Terça-feira");
        verificar("R04 aceita dia com acento e -feira",
                alunos.montarFicha(ana, new Exercicio[]{valido}));
        verificar("R05 aceita dia simples",
                alunos.montarFicha(ana, new Exercicio[]{new Exercicio("Supino", 3, 10, "sabado")}));
        verificar("R06 recusa dia invalido",
                !alunos.montarFicha(ana, new Exercicio[]{new Exercicio("Supino", 3, 10, "Segundona")}));
        verificar("R07 recusa series zero",
                !alunos.montarFicha(ana, new Exercicio[]{new Exercicio("Supino", 0, 10, "segunda")}));

        // --- Mensalidade: uma por mes
        Mensalidade dezembro = mensalidades.gerarMensalidade(ana, 99.90, LocalDate.of(2026, 12, 10));
        verificar("R08 gera mensalidade do mes", dezembro != null);
        verificar("R09 recusa segunda mensalidade no mesmo mes",
                mensalidades.gerarMensalidade(ana, 99.90, LocalDate.of(2026, 12, 25)) == null);
        verificar("R10 aceita mensalidade de outro mes",
                mensalidades.gerarMensalidade(ana, 99.90, LocalDate.of(2027, 1, 10)) != null);

        // --- Aviso de atraso
        verificar("R11 sem atraso, aluno nao tem atraso", !mensalidades.temAtraso(ana));
        mensalidades.gerarMensalidade(bruno, 99.90, LocalDate.of(2026, 11, 10));
        verificar("R12 mensalidade vencida e nao paga conta como atraso", mensalidades.temAtraso(bruno));
        verificar("R13 presenca e registrada mesmo com atraso", presencas.registrarPresenca("222"));
        verificar("R14 aluno nulo nao tem atraso", !mensalidades.temAtraso(null));

        // --- Inativar
        verificar("R15 inativa aluno", alunos.inativarAluno("222"));
        verificar("R16 aluno inativo continua cadastrado", alunos.buscarAluno("222") != null);
        verificar("R17 aluno inativo nao registra presenca", !presencas.registrarPresenca("222"));
        verificar("R18 aluno inativo nao recebe mensalidade",
                mensalidades.gerarMensalidade(bruno, 99.90, LocalDate.of(2027, 2, 10)) == null);
        verificar("R19 inativar de novo falha", !alunos.inativarAluno("222"));
        verificar("R20 inativar CPF inexistente falha", !alunos.inativarAluno("999"));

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
