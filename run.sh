#!/bin/bash

MYPATH="templates/"

tree -a -I '.git|node_modules|__pycache__' $MYPATH > tree.txt

find $MYPATH -type f  \
  -exec awk 'FNR==1{print "\n===== " FILENAME " ====="} {print}' {} + > bundle.txt

