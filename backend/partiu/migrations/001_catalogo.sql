CREATE TABLE challenges (
    id text PRIMARY KEY,
    position integer NOT NULL UNIQUE CHECK (position > 0),
    subject text NOT NULL,
    title text NOT NULL,
    summary text NOT NULL,
    prompt text NOT NULL,
    options text[] NOT NULL CHECK (cardinality(options) BETWEEN 2 AND 5),
    correct_option smallint NOT NULL CHECK (correct_option >= 0 AND correct_option < cardinality(options)),
    hint text NOT NULL,
    explanation text NOT NULL,
    minutes smallint NOT NULL CHECK (minutes > 0),
    xp smallint NOT NULL CHECK (xp > 0)
);

INSERT INTO challenges
    (id, position, subject, title, summary, prompt, options, correct_option, hint, explanation, minutes, xp)
VALUES
    ('desafio-da-rampa', 1, 'Física', 'O mistério da rampa',
     'Uma rampa pode mudar o jeito de mover uma caixa? Descubra o que acontece pelo caminho.',
     'Você precisa colocar uma caixa pesada em cima de uma bancada. Se usar uma rampa e desprezar o atrito, o que acontece?',
     ARRAY['Você faz menos força por uma distância maior.', 'Você faz mais força por uma distância menor.', 'A caixa fica com menos massa.'], 0,
     'Pense no comprimento do percurso. A rampa distribui o esforço ao longo de um caminho maior.',
     'A rampa troca força por distância. Sem atrito, a energia necessária para erguer a caixa até a mesma altura é a mesma.', 2, 40),
    ('gelo-na-bancada', 2, 'Química', 'O caso do gelo sumido',
     'Um cubo de gelo virou uma poça. Investigue a transformação.',
     'Quando um cubo de gelo derrete, o que muda na água?',
     ARRAY['As moléculas viram outro tipo de substância.', 'O estado físico muda de sólido para líquido.', 'As moléculas de água deixam de existir.'], 1,
     'Lembre que gelo e água líquida são feitos de moléculas de água.',
     'Derreter é uma mudança de estado físico. A água continua sendo a mesma substância, mas suas moléculas podem se mover umas em relação às outras.', 2, 40),
    ('rota-do-robo', 3, 'Computação', 'Código para o LSD',
     'Programe o caminho do robô e descubra como funciona uma repetição.',
     'O LSD começa na casa 0. Se ele repetir quatro vezes o comando “avance 2 casas”, em qual casa vai chegar?',
     ARRAY['Casa 4.', 'Casa 6.', 'Casa 8.'], 2,
     'A cada repetição, acrescente 2 à casa em que o LSD está.',
     'Os quatro avanços de duas casas levam o LSD às casas 2, 4, 6 e 8. A repetição permite escrever a mesma instrução uma vez e executá-la várias vezes.', 2, 40);
