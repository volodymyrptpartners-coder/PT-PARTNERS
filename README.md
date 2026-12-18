# Setup dev environment
```sh
python3 -m venv python_environment
source python_environment/bin/activate
pip install git+https://github.com/su115/sitegen.git#main

# tree alias
alias tree='tree -I "python_environment|__pycache__"'
```

