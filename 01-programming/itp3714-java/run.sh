#!/usr/bin/env bash
# -*- coding: utf-8 -*-
set -e

script_dir="$(dirname -- "${0}")"

java_file="${1}"
java_file="$(realpath -- "${java_file}")"

project_dir="$(dirname -- "${java_file}")"
project_dirname="$(basename -- "${project_dir}")"
compile_dir="${script_dir}/out/${project_dirname}"

mkdir -p "${compile_dir}"

javac -cp "${project_dir}" -d "${compile_dir}" "${java_file}"
java -cp "${compile_dir}" "$(basename -- "${java_file}" .java)"
