#!/usr/bin/env python3
"""
发布打包器: 把最新构建的 6 个 HTML 打包到 deploy/发布包/
用法: python3 make_release.py
"""
import os, shutil

FILES = ["index.html", "04-真题题库demo.html", "05-真题题库总库.html",
         "06-复习手册demo.html", "07-财经新闻室.html", "08-竞赛中心.html"]

def main():
    outdir = "deploy/发布包"
    os.makedirs(outdir, exist_ok=True)
    total = 0
    for f in FILES:
        if not os.path.exists(f):
            print(f"[release] 缺失: {f}（请先运行对应构建脚本）")
            continue
        shutil.copy2(f, os.path.join(outdir, f))
        total += os.path.getsize(f)
    print(f"[release] 打包完成 → {outdir}（{len(FILES)} 个文件, {total//1024} KB）")

if __name__ == "__main__":
    main()
