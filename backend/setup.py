from setuptools import setup, find_packages

setup(
    name="tradepulse",
    version="0.1.0",
    packages=find_packages(),
    install_requires=[
        'fastapi>=0.110.0,<0.116.0',
        'uvicorn[standard]>=0.27.0,<0.30.0',
        'httpx>=0.26.0,<0.28.0',
        'python-dotenv>=1.0.0,<2.0.0',
        'pydantic>=2.7.0,<3.0.0',
        'sqlalchemy>=2.0.0,<3.0.0',
        'python-jose[cryptography]>=3.3.0,<4.0.0',
        'passlib[bcrypt]>=1.7.4,<2.0.0',
        'python-multipart>=0.0.5,<1.0.0',
    ],
    python_requires='>=3.10',
)
