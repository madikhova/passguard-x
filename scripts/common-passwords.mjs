// Жиі құпиясөздер мен сөздердің оқу тізімі. Қолданылады:
//  - public/data/dictionary.json үшін (беріктікті талдау);
//  - public/data/leaks-sample.json үшін (резервтік режим, сандар ойдан алынған).
export const PASSWORDS = `123456 password 123456789 12345678 12345 qwerty 1234567 111111 123123 qwerty123
1q2w3e4r abc123 password1 1234567890 000000 iloveyou 1234 654321 qwertyuiop 666666
123321 7777777 555555 dragon monkey letmein football baseball master sunshine
princess welcome shadow superman michael admin admin123 login passw0rd p@ssw0rd
trustno1 hello hello123 freedom whatever qazwsx zxcvbnm asdfgh 1qaz2wsx 121212
starwars charlie donald batman access flower jordan pokemon secret love loveme
football1 maggie ginger cheese computer internet
11111111 987654321 112233 159753 zaq12wsx 1q2w3e 123qwe qweasd q1w2e3r4
student student123 parol parol123 йцукен пароль привет любовь солнышко құпиясөз сәлем махаббат қазақстан алматы
almaty astana kazakhstan qazaqstan aigerim aruzhan nurlan daniyar
cyber security hacker matrix killer summer winter spring autumn
password123 welcome1 admin1 root toor test test123 guest default changeme`
  .split(/\s+/)
  .filter(Boolean)

export const WORDS = `the and love you life time home work world family friend happy money music
game play star moon sun sky fire water earth wind light dark black white red blue green
gold silver king queen angel devil magic power dream heart soul blood night day city
house school mother father sister brother baby girl boy man woman name pass word key
lock open door cat dog bird horse tiger lion wolf bear eagle fish snake dragon
summer winter spring autumn january july august december monday friday
mama papa sabak dos zhan zhuldyz ai kun tau su ot kok aq qara alma bota
kitap mektep otan el jer nur bal ata ana apa aga ini qyz ul
kot sobaka solnce zvezda leto zima vesna osen dom mir drug
correct horse battery staple`
  .split(/\s+/)
  .filter(Boolean)
