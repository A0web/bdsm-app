from django.shortcuts import render


def home_view(request):
    """
    Render homepage view.

    中文说明：
    这是网站的首页视图函数，接收 HTTP 请求并渲染主页模板。
    该函数不会对数据库进行操作，仅返回一个简单页面用于验证 Django 运行。
    """
    # 渲染模板并返回响应对象
    return render(request, 'home.html', {
        'page_title': 'Django Home',  # 页面标题（英文命名，中文说明）
        'welcome_text': 'Hello, Django!',  # 欢迎文本（英文命名，中文说明）
    })

# Create your views here.
