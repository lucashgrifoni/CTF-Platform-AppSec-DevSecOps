# local-data (opcional)

Por defeito, o estado do participante **não** fica dentro do clone do repositório:

- `~/.appsec-ctf` (Linux / macOS)
- `%USERPROFILE%\.appsec-ctf` (Windows)
- Ou `APPSEC_CTF_HOME` se definir

Pode apontar `APPSEC_CTF_HOME` para um subdirectório **dentro** de `./local-data/` durante desenvolvimento. Não commite dados pessoais ou workspaces gerados.

## .gitignore

O ficheiro `.gitignore` nesta pasta ignora conteúdo gerado, mantendo apenas documentação.
